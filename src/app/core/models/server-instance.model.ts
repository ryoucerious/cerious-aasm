export interface ServerInstance {
  rconSchedules?: RconSchedule[];
  id: string;
  name: string;
  status?: 'online' | 'offline' | 'loading';
  state?: string;
  type?: string;

  // Minimal ARK server config fields
  sessionName?: string;
  serverPassword?: string;
  serverAdminPassword?: string;
  maxPlayers?: number;
  mapName?: string;
  gamePort?: number;
  rconPort?: number;
  motdMessage?: string;
  motdDuration?: number | null;
  queryPort?: number;
  /** Local address the server binds its sockets to (?MultiHome=). Empty means 0.0.0.0 (all interfaces). */
  multiHome?: string;
  rconPassword?: string;
  bPvE?: boolean;
  serverPVE?: boolean;
  difficultyOffset?: number;
  allowThirdPersonPlayer?: boolean;
  crossplay?: string[]; // e.g., ['Steam', 'Epic', 'Xbox', 'PlayStation']
  mods?: string[];
  /** Ids from `mods` that are loaded; older configs lack it, which means all of them. */
  enabledMods?: string[];
  coreMods?: string[];
  /** Per mod id: its INI settings, plus the display name under `_name`. */
  modSettings?: Record<string, ModSettings>;

  // Player Access: priority players (PlayersJoinNoCheckList.txt) and admins (AllowedCheaterAccountIDs.txt)
  useExclusiveList?: boolean; // Exclusive Join (the -exclusivejoin launch flag): only priority players can join
  exclusiveJoinPlayerIds?: string[]; // Priority player IDs, kept beside exclusiveJoinPlayers for older configs
  exclusiveJoinPlayers?: Array<{playerId: string, playerName?: string, dateAdded?: string}>; // Priority players: can join a full server
  adminPlayers?: Array<{playerId: string, playerName?: string, dateAdded?: string}>; // Admins; absent until a list is stored
  whitelistKickMessage?: string; // Custom message when non-whitelisted players are kicked

  // Advanced ARK server config fields
  xpMultiplier?: number;
  tamingSpeedMultiplier?: number;
  harvestAmountMultiplier?: number;
  dinoCharacterFoodDrainMultiplier?: number;
  dinoCharacterStaminaDrainMultiplier?: number;
  dinoCharacterHealthRecoveryMultiplier?: number;
  dinoCountMultiplier?: number;
  playerCharacterFoodDrainMultiplier?: number;
  playerCharacterStaminaDrainMultiplier?: number;
  playerCharacterHealthRecoveryMultiplier?: number;
  playerCharacterWaterDrainMultiplier?: number;
  playerCharacterDamageMultiplier?: number;
  playerCharacterResistanceMultiplier?: number;
  dinoCharacterDamageMultiplier?: number;
  dinoCharacterResistanceMultiplier?: number;
  structureResistanceMultiplier?: number;
  structureDamageMultiplier?: number;
  pvpStructureDecay?: boolean;
  allowFlyerCarryPvE?: boolean;
  alwaysNotifyPlayerLeft?: boolean;
  alwaysNotifyPlayerJoined?: boolean;
  enablePvPGamma?: boolean;
  disableStructureDecayPvE?: boolean;
  allowThirdPerson?: boolean;
  showMapPlayerLocation?: boolean;
  serverCrosshair?: boolean;
  serverForceNoHUD?: boolean;
  noTributeDownloads?: boolean;
  enableExtraStructurePreventionVolumes?: boolean;
  preventDownloadDinos?: boolean;
  preventDownloadItems?: boolean;
  preventDownloadSurvivors?: boolean;
  preventUploadDinos?: boolean;
  preventUploadItems?: boolean;
  preventUploadSurvivors?: boolean;
  crossArkAllowForeignDinoDownloads?: boolean;
  overrideOfficialDifficulty?: number;
  dayCycleSpeedScale?: number;
  dayTimeSpeedScale?: number;
  nightTimeSpeedScale?: number;
  dinoHarvestingDamageMultiplier?: number;
  playerHarvestingDamageMultiplier?: number;
  resourcesRespawnPeriodMultiplier?: number;
  structurePreventResourceRadiusMultiplier?: number;
  tribeNameChangeCooldown?: number;
  raidDinoCharacterFoodDrainMultiplier?: number;
  passiveTameIntervalMultiplier?: number;
  globalSpoilingTimeMultiplier?: number;
  globalItemDecompositionTimeMultiplier?: number;
  globalCorpseDecompositionTimeMultiplier?: number;
  cropGrowthSpeedMultiplier?: number;
  cropDecaySpeedMultiplier?: number;
  matingIntervalMultiplier?: number;
  matingSpeedMultiplier?: number;
  eggHatchSpeedMultiplier?: number;
  babyMatureSpeedMultiplier?: number;
  babyFoodConsumptionSpeedMultiplier?: number;
  babyCuddleIntervalMultiplier?: number;
  babyImprintingStatScaleMultiplier?: number;
  babyCuddleGracePeriodMultiplier?: number;
  babyCuddleLoseImprintQualitySpeedMultiplier?: number;
  babyImprintAmountMultiplier?: number;
  babyMaxIntervalMultiplier?: number;
  fuelConsumptionIntervalMultiplier?: number;
  allowAnyoneBabyImprintCuddle?: boolean;
  disableImprintDinoBuff?: boolean;
  allowRaidDinoFeeding?: boolean;
  onlyAllowSpecifiedEngrams?: boolean;
  preventOfflinePvP?: boolean;
  preventOfflinePvPInterval?: number;
  overrideStructurePlatformPrevention?: boolean;
  forceAllStructureLocking?: boolean;
  autoDestroyOldStructuresMultiplier?: number;
  maxTamedDinos?: number;
  enableCryoSicknessPVE?: boolean;
  disableCryopodFridgeRequirement?: boolean;
  disableCryopodEnemyCheck?: boolean;
  allowCryoFridgeOnSaddle?: boolean;
  maxPersonalTamedDinos?: number;
  personalTamedDinosSaddleStructureCost?: number;
  useOptimizedHarvestingHealth?: boolean;
  allowMultipleAttachedC4?: boolean;
  oviraptorEggConsumptionMultiplier?: number;
  structurePickupTimeAfterPlacement?: number;
  structurePickupHoldDuration?: number;
  allowIntegratedSPlusStructures?: boolean;
  allowCrateSpawnsOnTopOfStructures?: boolean;
  bDisableStructurePlacementCollision?: boolean;
  bAllowPlatformSaddleMultiFloors?: boolean;
  bAllowPlatformSaddleStacking?: boolean;
  bDisableFriendlyFire?: boolean;
  bDisableLootCrates?: boolean;
  bDisableStructureDecayPvE?: boolean;
  bDisableWeatherFog?: boolean;
  bEnableExtraStructurePreventionVolumes?: boolean;
  bIncreasePvPRespawnInterval?: boolean;
  bPvEDisableFriendlyFire?: boolean;
  bPvEAllowTribeWar?: boolean;
  bPvEAllowTribeWarCancel?: boolean;

  // Structure decay settings
  pveStructureDecayPeriodMultiplier?: number;
  pveStructureDecayDelay?: number;

  // Steam subsystem escape hatch
  disableSteamSubsystem?: boolean;
  bServerGameLogEnabled?: boolean;
  bShowCreativeMode?: boolean;
  bUseCorpseLocator?: boolean;
  bUseSingleplayerSettings?: boolean;
  bXPMultiplier?: number;

  showFloatingDamageText?: boolean;
  supplyCrateLootQualityMultiplier?: number;
  fishingLootQualityMultiplier?: number;
  layEggIntervalMultiplier?: number;
  forceAllowCaveFlyers?: boolean;
  bDisableDinoRiding?: boolean;
  bAllowFlyerSpeedLeveling?: boolean;
  bAllowSpeedLeveling?: boolean;
  tamedDinoCharacterFoodDrainMultiplier?: number;
  tamedDinoTorporDrainMultiplier?: number;

  customGameIni?: string;
  customGameUserSettingsIni?: string;

  // Launch parameters - additional command-line arguments
  launchParameters?: string; // Extra launch arguments like -MapModID=, -TotalConversionMod=, etc.

  // Wine/Proton compatibility (Linux only)
  disableWineCompatFlags?: boolean; // Disable Wine/Proton compatibility flags (advanced users only)

  // Server ordering for sidebar display
  sortOrder?: number; // Order of this server in the sidebar list

  /** The operator whose pool this server is in. Null or missing is the admin pool. */
  operatorUserId?: string | null;
  /** The server manager or attendant this server is assigned to. Null or missing is unassigned. */
  managerUserId?: string | null;

  perPlatformMaxStructuresMultiplier?: number;
  platformSaddleBuildAreaBoundsMultiplier?: number;
  maxPlatformSaddleStructureLimit?: number;
  maxGateFrameOnSaddles?: number;
  itemStackSizeMultiplier?: number;
  maxStructuresInRange?: number;
  autoSavePeriodMinutes?: number;
  kickIdlePlayersPeriod?: number;
  adminLogging?: boolean;
  allowHitMarkers?: boolean;
  allowCaveBuildingPvE?: boolean;
  enablePVPGamma?: boolean;
  disablePvEGamma?: boolean;
  globalVoiceChat?: boolean;
  proximityChat?: boolean;
  serverHardcore?: boolean;
  maxNumberOfPlayersInTribe?: number;
  overrideMaxExperiencePointsPlayer?: number;
  overrideMaxExperiencePointsDino?: number;
  dinoTurretDamageMultiplier?: number;
  allowCustomRecipes?: boolean;
  customRecipeEffectivenessMultiplier?: number;
  customRecipeSkillMultiplier?: number;
  bAutoUnlockAllEngrams?: boolean;
  bAllowUnlimitedRespecs?: boolean;
  clampResourceHarvestDamage?: boolean;
  autoDestroyDecayedDinos?: boolean;
  preventMateBoost?: boolean;
  pvePlatformStructureDamageRatio?: number;
  maxDifficulty?: boolean;
  useCorpseLifeSpanMultiplier?: number;
  wildDinoCharacterFoodDrainMultiplier?: number;
  wildDinoTorporDrainMultiplier?: number;
  passiveDefensesDamageRiderlessDinos?: boolean;
  disableImprinting?: boolean;

  // Cluster functionality
  /**
   * The cluster chosen in Settings → Clusters. When set, its ID and this machine's folder for it
   * are used, and clusterId and clusterDirOverride are not.
   */
  clusterRef?: string | null;
  clusterId?: string; // ARK cluster id string passed as -ClusterId
  /** Monotonic configuration revision. */
  configRevision?: number;
  /** Hosting mesh node. Absent when this install is not in a mesh. */
  nodeId?: string;
  clusterName?: string; // Name of the cluster (for display purposes)
  clusterOrder?: number; // Order in which this server should start within the cluster (0-based)
  clusterRole?: 'primary' | 'secondary' | 'backup'; // Role of this server within the cluster

  // ARK Cluster Parameters
  clusterDirOverride?: string; // Path to shared cluster directory for character/item transfers
  noTransferFromFiltering?: boolean; // Allow transfers from any server in cluster

  // Stat multipliers (12 stats each, default 1.0)
  perLevelStatsMultiplier_Player?: number[]; // [Health, Stamina, Torpidity, Oxygen, Food, Water, Temperature, Weight, MeleeDamage, MovementSpeed, Fortitude, CraftingSkill]
  perLevelStatsMultiplier_DinoTamed?: number[];
  perLevelStatsMultiplier_DinoWild?: number[];
  perLevelStatsMultiplier_DinoTamed_Add?: number[];
  perLevelStatsMultiplier_DinoTamed_Affinity?: number[];
  perLevelStatsMultiplier_DinoTamed_Torpidity?: number[];
  perLevelStatsMultiplier_DinoTamed_Clamp?: number[];

  // Automation settings
  autoStartOnAppLaunch?: boolean; // Start server when application launches
  autoStartOnBoot?: boolean; // Start server on system boot (requires Windows service)
  crashDetectionEnabled?: boolean; // Monitor and restart on crashes
  crashDetectionInterval?: number; // How often to check process health (seconds)
  maxRestartAttempts?: number; // Max restart attempts before giving up
  scheduledRestartEnabled?: boolean; // Enable scheduled restarts
  restartFrequency?: 'none' | 'daily' | 'weekly' | 'custom'; // How often to restart
  restartTime?: string; // Time to restart (HH:MM format); the first of restartTimes
  restartTimes?: string[]; // Every time of day to restart (HH:MM); unset in older versions
  restartDays?: number[]; // Days of week to restart (0=Sunday, 1=Monday, etc.)
  restartWarningMinutes?: number; // Minutes to warn players before restart

  // Runtime information (not persisted)
  players?: number; // Current player count
  memory?: number; // Memory usage in MB (runtime only)
  cpu?: number | null; // Process CPU usage as a percentage of the whole machine (runtime only)
  startedAt?: number | null; // Epoch ms the server process was spawned, for uptime (runtime only)
  message?: string; // Status message (runtime only)

  // Discord Integration
  discordConfig?: {
    enabled: boolean;
    webhookUrl: string;
    notifications?: {
      serverStart?: boolean;
      serverStop?: boolean;
      serverCrash?: boolean;
      serverUpdate?: boolean;
      serverJoin?: boolean;
      serverLeave?: boolean;
    };
  };

  // Broadcasts
  broadcastConfig?: {
    enabled?: boolean;
    messages?: Array<{
      id: string;
      message: string;
      interval: number;
      enabled: boolean;
    }>;
  };
}

export type ModSettings = Record<string, string> & { _name?: string };
export interface RconSchedule {
  id: string;
  enabled: boolean;
  command: string;
  mode: 'interval' | 'daily';
  intervalMinutes?: number;
  times?: string[];
}

/** A row of the mods page. */
export interface ModEntry {
  core?: boolean;
  id: string;
  name: string;
  enabled: boolean;
  /** The mod's INI settings, without `_name`. */
  settings: Record<string, string>;
}

/** A server's settings before the backend has assigned it an id. */
export type ServerInstanceDraft = Omit<ServerInstance, 'id'> & { id?: string };

/** Reply to save-server-instance, or the local answer when nothing changed. */
export interface SaveInstanceResult {
  success: boolean;
  instance?: ServerInstance;
  error?: string;
  /** True when the save was skipped because nothing differed from the last saved copy. */
  unchanged?: boolean;
}

/** Per-instance broadcasts. Every field is optional: they arrive over the wire unchecked. */
export interface InstanceStateEvent {
  instanceId?: string;
  state?: string;
  /** Sent with a running state by the node hosting a server elsewhere in a mesh. */
  startedAt?: number;
}

export interface InstancePlayersEvent {
  instanceId?: string;
  players?: number;
  /** Older backends sent the count under this name. */
  count?: number;
}

export interface InstanceMemoryEvent {
  instanceId?: string;
  memory?: number;
}

export interface InstanceCpuEvent {
  instanceId?: string;
  cpu?: number;
}

export interface RconStatusEvent {
  instanceId?: string;
  connected?: boolean;
}
