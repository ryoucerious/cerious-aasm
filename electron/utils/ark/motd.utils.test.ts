import { encodeMotdMessage, readMotdFromIni } from './motd.utils';

describe('motd.utils', () => {
  it('writes every kind of line break as \\n', () => {
    expect(encodeMotdMessage('One\r\nTwo\nThree\rFour')).toBe('One\\nTwo\\nThree\\nFour');
  });

  // The panel's lines came first in files the old merge wrote; ARK's stale value came after.
  it('reads the first Message and Duration under [MessageOfTheDay] only', () => {
    expect(readMotdFromIni('[ServerSettings]\nMessage=Nope\n[MessageOfTheDay]\nMessage=Hi\\nthere\nDuration=30\nMessage=Old\nDuration=5\n'))
      .toEqual({ motdMessage: 'Hi\nthere', motdDuration: 30 });
  });

  it('matches the section and keys in any case', () => {
    expect(readMotdFromIni('[messageoftheday]\r\nmessage = Hi\r\n')).toEqual({ motdMessage: 'Hi' });
  });

  it('keeps a message that looks like a number or contains = as text', () => {
    expect(readMotdFromIni('[MessageOfTheDay]\nMessage=12345')).toEqual({ motdMessage: '12345' });
    expect(readMotdFromIni('[MessageOfTheDay]\nMessage=a=b')).toEqual({ motdMessage: 'a=b' });
  });

  it('leaves out a duration that is not a number, and everything when there is no section', () => {
    expect(readMotdFromIni('[MessageOfTheDay]\nMessage=x\nDuration=soon')).toEqual({ motdMessage: 'x' });
    expect(readMotdFromIni('[ServerSettings]\nMessage=x')).toEqual({});
  });
});
