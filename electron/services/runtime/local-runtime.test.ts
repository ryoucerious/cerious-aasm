jest.mock('../server-instance/server-instance.service', () => ({
  serverInstanceService: { startServerInstance: jest.fn() }
}));
jest.mock('../server-instance/server-lifecycle.service', () => ({ serverLifecycleService: {} }));
jest.mock('../server-instance/server-management.service', () => ({
  serverManagementService: { getAllInstances: jest.fn().mockResolvedValue({ instances: [] }) }
}));
jest.mock('../server-instance/server-monitoring.service', () => ({
  serverMonitoringService: {
    startMemoryPolling: jest.fn(), startPlayerPolling: jest.fn(), startCpuPolling: jest.fn(),
    stopMemoryPolling: jest.fn(), stopPlayerPolling: jest.fn(), stopCpuPolling: jest.fn()
  }
}));
jest.mock('../server-instance/server-operations.service', () => ({ serverOperationsService: {} }));
jest.mock('../server-instance/server-process.service', () => ({ serverProcessService: {} }));
jest.mock('../../utils/ark/ark-server/ark-server-state.utils', () => ({ getNormalizedInstanceState: jest.fn() }));
jest.mock('../../utils/ark/instance.utils', () => ({ getInstance: jest.fn(), saveInstance: jest.fn() }));
jest.mock('../ark-config.service', () => ({ arkConfigService: {} }));
jest.mock('../rcon.service', () => ({ rconService: {} }));
jest.mock('../messaging.service', () => ({ messagingService: { sendToAll: jest.fn() } }));

import { serverInstanceService } from '../server-instance/server-instance.service';
import { messagingService } from '../messaging.service';
import { localRuntime } from './local-runtime';
import { arkConfigService } from '../ark-config.service';
import * as instanceUtils from '../../utils/ark/instance.utils';
import { getNormalizedInstanceState } from '../../utils/ark/ark-server/ark-server-state.utils';

describe('LocalRuntime readiness', () => {
  afterEach(() => jest.useRealTimers());
  it('waits through startup and rejects a failed process', async () => {
    jest.useFakeTimers();
    jest.mocked(getNormalizedInstanceState).mockReturnValue('starting');
    let finished = false;
    const ready = localRuntime.waitUntilRunning('s1').then(() => { finished = true; });
    await jest.advanceTimersByTimeAsync(1000);
    expect(finished).toBe(false);
    jest.mocked(getNormalizedInstanceState).mockReturnValue('running');
    await jest.advanceTimersByTimeAsync(1000);
    await ready;
    expect(finished).toBe(true);
    jest.mocked(getNormalizedInstanceState).mockReturnValue('stopped');
    await expect(localRuntime.waitUntilRunning('s1')).rejects.toThrow('did not start');
  });
});

describe('LocalRuntime.saveIni', () => {
  const ark = arkConfigService as unknown as Record<string, jest.Mock>;
  const utils = instanceUtils as unknown as Record<string, jest.Mock>;
  const saved = { id: 's1', name: 'Alpha' };

  beforeEach(() => {
    ark.readIniFile = jest.fn().mockReturnValue('OLD');
    ark.writeIniFile = jest.fn();
    ark.parseIniToConfig = jest.fn().mockReturnValue({});
    utils.getInstance.mockReturnValue({ id: 's1', name: 'Alpha' });
    utils.saveInstance.mockResolvedValue(saved);
  });

  it('reads the file before writing it and passes that text to the merge', async () => {
    await localRuntime.saveIni('s1', 'GameUserSettings.ini', 'NEW');

    expect(ark.parseIniToConfig).toHaveBeenCalledWith('GameUserSettings.ini', 'NEW', 'OLD');
    expect(ark.readIniFile.mock.invocationCallOrder[0]).toBeLessThan(ark.writeIniFile.mock.invocationCallOrder[0]);
  });

  it('still saves when the old file cannot be read', async () => {
    ark.readIniFile.mockImplementation(() => { throw new Error('EACCES'); });

    await expect(localRuntime.saveIni('s1', 'GameUserSettings.ini', 'NEW')).resolves.toEqual(saved);
    expect(ark.parseIniToConfig).toHaveBeenCalledWith('GameUserSettings.ini', 'NEW', '');
  });
});

const startServerInstance = serverInstanceService.startServerInstance as jest.Mock;
const sendToAll = messagingService.sendToAll as jest.Mock;

describe('LocalRuntime.start', () => {
  beforeEach(() => {
    startServerInstance.mockResolvedValue({ started: true, instanceId: 's1' });
  });

  it('broadcasts the state and log of a server started without callbacks, as a local start does', async () => {
    await localRuntime.start('s1');

    const [, onLog, onState] = startServerInstance.mock.calls[0];
    onState('running');
    onLog('Server has completed startup');

    expect(sendToAll).toHaveBeenCalledWith('server-instance-state', { state: 'running', instanceId: 's1' });
    expect(sendToAll).toHaveBeenCalledWith('server-instance-log', { log: 'Server has completed startup', instanceId: 's1' });
  });

  it('uses the callbacks it is given', async () => {
    const onLog = jest.fn();
    const onState = jest.fn();

    await localRuntime.start('s1', onLog, onState);

    expect(startServerInstance).toHaveBeenCalledWith('s1', onLog, onState);
  });
});
