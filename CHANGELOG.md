# Changelog

All notable changes to Cerious AASM (ARK: Survival Ascended Server Manager) will be documented in this file.

## [1.3.7] - 2026-12-11

The Dragontopia map, and no ARK log window when a server starts on ARK 101.9.

> **Upgrading.**
>
> - Update every machine in a mesh to the same version.

### New Features & Improvements

- **Dragontopia Map**: The server map dropdown has Dragontopia, the skyworld map from Wildcard's paid Dragontopia expansion, as `Dragontopia_WP` (the server map name the ARK community wiki gives), with its own artwork on server cards and the server page header. The first start of a new Dragontopia world takes several minutes while ARK fills it with creatures (two to three minutes in testing), and the server shows Starting until it is ready. A server stopped before then has no saved world yet, so its next start takes as long again. Once up, it used 13 to 18 GB of memory in testing, against about 10 GB for The Island.

### Bug Fixes

- **ARK's Log Window Opened When a Server Started**: Since ARK 101.9, starting a server on Windows opened ARK's log window, titled `ASA 101.9 | <server> | <map> | ... | Mem: ...`. Servers are started hidden, but ARK now uses Unreal Engine's newer log window, which shows itself anyway (`-NOCONSOLE` does not stop it). Servers now start with Unreal's `-OldConsole` switch, whose console keeps the hidden start. A `-OldConsole` already in Launch Arguments is not added twice. Servers with AsaApi are unchanged, because AsaApiLoader starts ARK without passing the hidden start on.

## [1.3.6] - 2026-12-08

The message of the day on the General tab, moves between mesh machines that bring the whole server and its schedules, and backups that keep the AsaApi loader.

> **Upgrading.**
>
> - Update every machine in a mesh to the same version.
> - A server moved to another machine with an earlier version left its AsaApi (`AsaApiLoader.exe` and the `ArkApi` folder with its plugins and their configs) and its mod config files on the old machine. The old machine keeps them for 14 days after the move, in `AASMServer/ShooterGame/Saved/MeshMoved/<server id>-<time>` under its Server Data Directory. While the server is stopped, copy what is missing into `AASMServer/ShooterGame/Saved/Servers/<server id>` on its new machine, keeping the same folder layout.
> - The restart schedules, broadcasts and scheduled backups of servers moved with an earlier version start again when the app restarts, which updating does.
> - A setting edited by hand in the INI files ARK writes is replaced at the next start when Expert Mode has the same setting in the same section. Make such edits in Expert Mode.

### New Features & Improvements

- **Message of the Day on the General Tab**: The General tab has **Message of the Day**, a box that takes several lines, and **Message Duration (seconds)**. They are written to GameUserSettings.ini under `[MessageOfTheDay]` as `Message=` and `Duration=`, with each line break written as `\n`. An empty message means no message of the day. An MOTD edited or removed in Expert Mode shows in the fields, and an MOTD already in a server's GameUserSettings.ini appears there after updating. Copy Settings copies both under General. Like other settings, a change takes effect at the next restart.

### Bug Fixes

- **Moves Left AsaApi and Mod Configs Behind**: Moving a server to another machine in a mesh carried only its saves, its INI files and a few settings files. AsaApi (`AsaApiLoader.exe` and the `ArkApi` folder with its plugins and their configs), mod config files and backup settings stayed on the old machine. A move now carries everything in the server's folder except logs, crash reports and the game files the new machine's own ARK install supplies. A server's downloaded mods now go with it too, so a server with many mods takes longer to move.
- **Moved Servers' Schedules Did Not Run**: A server moved to another machine showed its restart schedule as on, but it was never restarted, and its broadcasts and scheduled backups did not run either. The new machine set these up only when the app started or the server's settings were saved. It now starts them as soon as the server's files arrive, from the settings the server brought, and the old machine stops its own for a server that has left. Turning a schedule off and on again is no longer needed.
- **Backups Left Out the AsaApi Loader**: A backup skipped every file directly in the server's `ShooterGame/Binaries/Win64` folder, to leave out the game files copied there from the shared ARK install at every start. That also left out `AsaApiLoader.exe`, so a restored server had its AsaApi plugins but started without AsaApi. Backups now leave out only the files the shared install supplies. Restoring a backup made with an earlier version keeps the server's current loader when the backup has an `ArkApi` folder.
- **Expert Mode Edits Undone by a Restart**: A setting edited in Expert Mode while its server ran, such as the message of the day, came back as the old value after the restart. ARK writes its own copy of GameUserSettings.ini when it stops, and the next start merged both copies with ARK's line last, which is the one ARK uses. Where both copies have a setting, the app's copy is now used. Settings that only ARK's copy has are still kept.
- **Number-Only Passwords Blocked Saving**: A server password, admin password or session name made only of digits and saved from Expert Mode was stored as a number. The server's settings could then no longer be saved, with an error that the password must be a string. These settings are now kept as text, including ones an earlier version stored as numbers.
- **Mod Changes Reported as Saved**: Adding, removing, enabling or disabling a mod, or changing its settings, said it had succeeded even when a settings check stopped the save. Now only the reason the save was stopped is shown.

## [1.3.5] - 2026-11-28

Admins and priority players managed from the Player Access page, a player chart that keeps up and counts every machine in a mesh, dev builds of mods, and no console window when a server starts.

> **Upgrading.**
>
> - Update every machine in a mesh to the same version.
> - The Whitelist page is now **Player Access**, and its list is now **Priority Players**. That list is shown and written to `PlayersJoinNoCheckList.txt` whether or not Exclusive Join is on. Players listed while Exclusive Join was on can still join a full server after it is turned off, as before.
> - IDs already added by hand to `AllowedCheaterAccountIDs.txt` or `PlayersJoinNoCheckList.txt` appear on the Player Access page the first time it opens, and are kept from then on.

### New Features & Improvements

- **Admins and Priority Players**: The Player Access page keeps two lists per server.
  - **Admins** can use admin commands without the admin password. They are written to `ShooterGame/Saved/AllowedCheaterAccountIDs.txt`.
  - **Priority Players** can join when the server is full. They are written to `PlayersJoinNoCheckList.txt`. Turn on **Only priority players can join (Exclusive Join)** to use the list as a whitelist, as before.
  - Each list has Add Player, Bulk Add, Remove and Clear All, and accepts only EOS IDs (32 characters, 0-9 and a-f). Both files are written on every save and before every start, on whichever machine in the mesh hosts the server. Copy Settings copies both lists under Player Access.

### Bug Fixes

- **Player Chart Read Low in a Mesh**: The dashboard's Player Activity chart counted only the servers hosted on the machine you were connected to. It now counts every machine's servers, using the player counts their hosts report. A pool member's chart includes the servers they can see on other machines.
- **Player Chart Lagged Behind**: Counts were taken once a minute and the chart fetched them once a minute, so it could trail the live count by a couple of minutes. A changed player count, or a server starting or stopping, is now recorded within seconds, and the dashboard redraws at once.
- **Dev Builds of Mods Refused**: Adding a mod as `<id>-dev` (for example `731604991-dev`) to load its dev build failed with "Mod ID must be a numeric CurseForge ID". It is accepted now. Core mods that are dev builds are not checked for updates.
- **Console Window When a Server Started**: On Windows, a console program started with a server, such as `AsaApiLoader.exe` on a server with AsaApi, could open a console window. Servers now start without one, and `stderr.log` is still written.

## [1.3.4] - 2026-11-02

Uninstall AsaApi from a server, crash recovery that no longer misses a map that dies at startup, and a new mesh machine that can install ARK while the rest of the mesh keeps running.

> **Upgrading.**
>
> - Update every machine in a mesh to the same version.
> - Uninstalling AsaApi deletes the server's whole `ArkApi` folder, plugins and their configs included. Take a backup first if you may want them back.

### New Features & Improvements

- **Uninstall AsaApi**: The ArkApi tab has an **Uninstall AsaApi** button once AsaApi is installed. After a confirmation that names how many plugins go with it, it deletes `AsaApiLoader.exe` and the whole `ArkApi` folder, and the server starts on `ArkAscendedServer.exe` again. The server must be stopped first. It works for a server on any machine in the mesh, and needs the Manage mods permission.
- **Crash Recovery Retries CurseForge Outages**: A server that exits because CurseForge could not list its mods (`Requested mods failed to load`, `serverUnreachable`) is restarted after 1, 2, 5 and then every 10 minutes for as long as CurseForge is down. These restarts do not count towards the maximum restart attempts.
- **Crash Recovery Explains Itself**: Every time a crashed server is not restarted, the log says why: stopped by hand, server files updating, a restart already under way, waiting out a retry, or crash detection off.

### Bug Fixes

- **Crash Detection Missed Crashes**: A crash was only noticed on the next check, up to 5 minutes later, and a server whose settings reached `config.json` without the Automation page (moved from another machine, saved on a mesh peer, cloned or restored) could show crash detection on with nothing watching it. Crash detection now acts within seconds of the exit, reads the server's settings from `config.json` at that moment, and starts watching the server if it was not already.
- **New Mesh Machine Could Not Install ARK**: Settings → ARK Installation refused to install or update while any server in the mesh was running, including servers on other machines, so a new member had to leave the mesh to install ARK. It now counts only this machine's servers.
- **Console Stopped Following the Log**: The Console decided whether to keep scrolling after new lines arrived, so a burst of output, or opening the page on a full log, read as the user having scrolled up and the view stopped following for good. It now follows until you scroll up, and again once you scroll back to the bottom.
- **Large Plugins Refused**: Plugin ZIPs and the ArkApi files copied when cloning a server were capped at 50 MB, so a large plugin, or a server with many plugins, could not be installed or cloned. The cap is gone. Clone archives are still limited to ArkApi files and the loader, and unsafe paths and linked folders are still refused.

## [1.3.3] - 2026-10-21

Smaller backups of long-running maps, scheduled backups that take turns, and backups that no longer fail when ARK rotates a world save.

> **Upgrading.**
>
> - Update every machine in a mesh to the same version.
> - New backups leave out ARK's dated world copies. To keep them all as before, turn on **Include every dated world save** in a server's Backups tab.
> - Up to 3 scheduled backups now run at once; change this in Settings → Servers → Scheduled Backups.

### New Features & Improvements

- **Smaller Backups of Long-Running Maps**: A backup keeps one world per map, stored as `<Map>.ark`, along with every player profile and tribe file. ARK's dated world copies (`<Map>_DD.MM.YYYY_HH.MM.SS.ark`), which can reach several gigabytes on an old map, are left out. The current world is used when it reads back unchanged; if it changes during the read, which means the server is still writing it, the newest dated copy is stored in its place. A server's Backups tab has **Include every dated world save** to keep all of them as before.
- **Scheduled Backups Take Turns**: Servers whose backups are due at the same time no longer all save and zip at once. Settings → Servers → Scheduled Backups sets how many run together (3 by default); the rest wait their turn. Manual backups never wait.

### Bug Fixes

- **Rotated World Copies Failed a Backup**: A dated world copy that ARK deleted while a backup ran failed the whole backup with `ENOENT`. It is now skipped, and when the copy chosen as a map's world is gone, the next newest is used.

### Documentation

- **systemd and Game Servers**: The installation guide explains that restarting the service stops every game server it runs, whatever `KillMode` is set, because the app stops its servers on exit and stops leftovers on start.

## [1.3.2] - 2026-10-19

Stay signed in with Remember me, keep backups on any folder or drive, and scheduled backups that no longer fail while a server is saving.

> **Upgrading.**
>
> - Update every machine in a mesh to the same version.
> - Existing relative backup locations keep working unchanged. Absolute paths are now accepted as well.
> - Web sign-ins made before the update end after 24 hours, as before. Remember me applies from the next sign-in.

### New Features & Improvements

- **Remember Me at Sign-In**: The sign-in page has a Remember me toggle. In a browser, a remembered sign-in lasts 30 days by default, set from 1 to 365 days in Settings → Web Server → Stay Signed In; a change applies from the next sign-in, without restarting the web server. Without Remember me, the sign-in ends when the browser closes and never lasts more than 24 hours. In the desktop app of a mesh member, Remember me keeps the password encrypted by the operating system and signs in at launch; signing out forgets it.
- **Backup Locations on Any Folder**: The app default in Settings → Storage and each server's Backups tab accept a full path to any folder on the machine or a network share, such as `D:\ARK Backups` or `\\nas\backups`, as well as relative folders. A folder button opens a picker in the desktop app. Each server's backups go in a subfolder named after its server ID, so several servers can share one folder.
- **Backup Copies Location**: Settings → Storage can keep the latest backups of servers on other mesh machines in a folder of your choice instead of next to the server data. Existing copies stay where they are.
- **A Way Out of a Mesh That Cannot Reconnect**: While this machine is in a mesh but its copy of the mesh is not running, Settings → Mesh shows the machine, the mesh ID and why it cannot reconnect: waiting for another member, missing or unreadable mesh credentials or certificates, or a mesh database that failed to start. The desktop app on that machine can always choose **Leave anyway** there, whoever is signed in; in a browser it still takes permission to remove machines.

### Bug Fixes

- **Scheduled Backups Failed While a Server Was Running**: ARK writes a temporary `.arkrbf` file while it saves the world and deletes it moments later, and a backup that listed it first failed with `ENOENT`. Backups now skip these files, along with any other file or folder that disappears while the backup runs. A save, profile, tribe or config file that disappears still fails the backup, so an incomplete archive is never reported as complete.
- **Mesh Settings Were Empty While Reconnecting**: A machine that was in a mesh but not yet back in touch with it showed only a warning, with no details and no way to leave.

### Security

- **Absolute Backup Locations Need Change Settings**: Backups contain the world saves and the INI files, including admin and RCON passwords. Choosing a new absolute location for a server's backups takes an Admin or the Change settings permission; someone who may only create backups can still pick relative folders and keep a location already set. Absolute paths are checked as before: traversal, Windows device names, alternate data streams, symlinks and junctions are refused, and the folder must be readable and writable before it is saved.
- **Remembered Sessions Expire on the Server**: A remembered browser sign-in carries its own expiry, kept with the encrypted session store, so the server refuses it after the configured days even if the browser still holds the cookie.

## [1.3.1] - 2026-10-18

More control over backups, mods and automation, with fixes for cloning, plugin uploads and backups of running servers.

> **Upgrading.**
>
> - Update every machine in a mesh to the same version.
> - Backup locations are relative folders inside each server's app-managed backup area on its hosting machine. Leaving the server setting blank inherits that machine's app default. Existing backups are not moved when the location changes; select their previous location to access them again. Docker locations remain inside the app's mounted data volume.
> - Core-mod checks need a CurseForge API key in Settings → Updates on each hosting machine, or the CURSEFORGE_API_KEY environment variable. The first check establishes a baseline without restarting servers.

### New Features & Improvements

- **Configurable Backup Locations**: Settings → Storage has an app default, and each server's Backups tab can override it. Both are available from the desktop and web interfaces. In a mesh, server backup settings and operations run on the machine hosting that server.
- **Scheduled RCON Commands**: A server's Automation tab can hold several independent commands, each with a repeat interval of one minute or more, or several daily times in the hosting machine's timezone. Commands are not limited to dino wipes. Missed occurrences while disconnected are skipped, and changing schedules requires RCON permission.
- **Core Mods**: Mark a mod as core for an individual server. Every 15 minutes, its host checks CurseForge for new files and uses the normal warning, save and restart cycle when an enabled core mod updates. Other servers using that mod without marking it core are left alone.
- **Mod Load Order**: Move mods up or down on the Mods tab. Enabled mods now follow that same order in the server's launch command.
- **App Updates From Anywhere**: Any install that can update itself now does so from the update icon beside the version, in the desktop window or the web interface, after a confirmation that warns the restart stops this machine's servers. Headless Windows (NSIS) and Linux AppImage installs download, install and restart with their original command line. Headless .deb and .rpm installs update when the app runs as root, as a systemd service usually does, or may run sudo without a password. Under a systemd service the app exits for systemd to restart it, which needs `Restart=on-failure` or `Restart=always`. Installs that cannot update themselves still show instructions.
- **Mesh App Updates Only Where No One Is Needed**: Settings → Mesh disables Update app for a machine whose update would wait on its own screen for an administrator, such as a Windows install for all users or a .deb or .rpm install that asks for a password, and says why. The machine checks again when the command arrives, so it never stops its app to wait at a prompt. Machines on older versions are offered the update as before.

### Bug Fixes

- **Docker's Update Button Only Showed Instructions**: The web interface now downloads and installs a release's runtime archive from the update icon, displays progress and errors, and restarts the app process inside the running container. Progress now reaches browsers, which previously saw no updates while downloading. The image gives the app user ownership of `/app`, whose root ownership made the entrypoint fail and stop the container after the download; an image that still cannot apply an update shows the `docker compose pull` steps instead. Runtime extraction uses supported tar options and checks that the archive version matches the release. Releases without a runtime archive still offer manual instructions; desktop update behavior is unchanged.
- **Restart All Ran Servers Together**: Restart All now completes each server's countdown, save, stop and startup before proceeding to the next, including servers on other mesh machines. It follows the signed-in user's server access, rejects duplicate sequences from that user, and stops the sequence when a restart fails or is cancelled.
- **ASA API ZIP Uploads Failed in Electron**: Plugin uploads resolve the selected file's native path through the desktop bridge when available, with a byte-upload fallback for browsers and files without a native path.
- **Clones Lost Whitelist and Plugin Settings**: Cloning reads the source's full current configuration, preserves the enabled whitelist switch, and copies ArkApi plugin files, configuration and the ASA API loader to the new server, including across mesh hosts. A failed plugin copy is reported instead of claiming the clone completed successfully.
- **Transferred Server Names Blocked Settings Changes**: Display names containing punctuation such as asterisks, quotes, parentheses and slashes no longer block saving a server's settings. Server directories continue to use validated IDs, and control characters remain forbidden in names.
- **Backups Failed While Servers Were Running**: Backups save the running world first, exclude transient logs and lock files, and retry temporary file-access failures. A failed world save or a persistently unreadable required file fails the backup instead of silently producing an incomplete archive.

### Security

- **Backup Locations Stay Inside the App**: Host-side validation rejects absolute paths, traversal, Windows device names and alternate data streams. Existing path components are checked for symlinks and junctions whenever a backup directory is resolved, and server-specific folders keep backup locations separate.
- **Plugin Clone Archives Are Restricted**: Clone transfers are limited to ArkApi files and the loader, enforce archive size limits, and reject unsafe paths and linked destination folders.

## [1.3.0] - 2026-10-08

The mesh. Several machines running Cerious AASM can now be joined and run as one: the servers on every machine are managed from any of them, a server moves to another machine in a few clicks, and a cluster spans machines without a shared folder. No machine is "the main one", and a machine that goes offline takes nothing down with it but its own servers. Every install, mesh or not, also gets ranges of server ports with Windows Firewall opened in one click, a Restart button and Restart All with in-game warnings, several scheduled restarts a day, and settings that can be changed while a server runs. The [Mesh guide](docs/MESH-GUIDE.md) covers all of it.

> **Upgrading.**
>
> - Nothing about the mesh changes a standalone install until you create or join one. Every machine in a mesh has to run the same version.
> - New servers take their ports from this machine's server ports (Settings → Server Defaults → Server Ports): 7777-7900 for game ports, 27015-27030 for query ports and 27020-27050 for RCON unless you change them, instead of ten ports up from the last server. Existing servers keep the ports they have, and any outside the ranges are listed on that card. On Windows, choose **Open in Windows Firewall** there once, so Windows stops asking about each new server.
> - Docker: the Compose file publishes the mesh's two ports (4747 and 4002, TCP). Nothing listens on them until the container joins a mesh. Behind a reverse proxy, set `AASM_TRUST_PROXY` (see Security).
> - On Windows, an app update now installs without the installer's windows and starts the app again by itself.

### Security

- **Trusted Reverse Proxies**: Behind a reverse proxy, the sign-in limiter saw the proxy's address for every client, so one person guessing a username could lock it out for everyone, and the session cookie was never marked `Secure` because the app never saw HTTPS itself. Set `AASM_TRUST_PROXY` to your proxy's address, a subnet, `loopback` or the number of proxies in front, and the app uses each client's real address and marks the cookie `Secure` when the proxy took HTTPS. `X-Forwarded-*` headers from anyone else are still ignored.
- **Mesh Connections Are Encrypted and Checked**: Machines in a mesh talk over TLS with certificates from the mesh's own certificate authority, made when the mesh is created. A machine without one, or one the mesh removed, is refused. An enrollment token adds one machine and stops working after 15 minutes, and an account's password is stored again with Argon2id at its first sign-in to the mesh.

### New Features & Improvements

- **The Mesh**: Create a mesh on one machine in Settings → Mesh, then join others with an enrollment token made on any member. Windows, Linux and Docker installs can all join. Every machine runs the full app and its own ARK servers, keeps a copy of the mesh's list of machines, servers, accounts and clusters, and carries on running its servers whatever happens to the others. Changes to the whole mesh need more than half of its machines to agree, so three or more machines are recommended. A machine leaves with **Leave**, an Admin takes one out with **Remove**, and a mesh that lost machines for good can **Force remove** them so the rest can agree again.
- **Servers on Every Machine**: Start, stop, the console, players, RCON, settings, INI files, mods, the cluster, ArkApi plugins, backups, the whitelist, and the Automation, Discord and Broadcasts pages all work for a server on another machine, from the app or the web interface on any member. Start All, Stop All and Restart All cover every machine. The sidebar groups servers by machine, the dashboard can filter by machine, and the servers of a machine that cannot be reached say **Unreachable** until it answers again.
- **Choose the Machine for a New Server**: Add Server, Clone and Import from Backup have a **Machine** list. **Auto-select** picks the machine with the most free memory, disk and CPU and the fewest servers, skipping machines without ARK and those set to **Skip new servers**.
- **Move a Server to Another Machine**: A stopped server moves with its settings, its saves, its whitelist and its INI files, custom lines included, with progress shown as it copies. A move that fails part way can carry on from where it stopped, and the old copy is kept for 14 days. Servers never move by themselves.
- **Clusters Across Machines**: Settings → Clusters makes clusters any server in the mesh can join. The app keeps each cluster's transfer files on every machine over the mesh's own connection, so no shared folder is needed, and can tell a player privately when their upload has reached every machine in the cluster.
- **Accounts and Roles Across the Mesh**: Accounts and roles are the same on every machine, and in a mesh the desktop app signs in with a mesh account too, with **Sign out** in its user menu. A joining machine's own admin password keeps working as a new **Machine Admin** account for that machine, which its sign-in page names. A Machine Admin runs the servers on their own machine, can move servers, and can update ARK and the app there.
- **Machine Health**: A mesh indicator in the top bar, a card for each machine in Settings → Mesh (Connected or Unreachable, version, address, last contact, and a warning when Windows Firewall keeps players out), and a Machines card on the dashboard. **Check reachability** lists in plain words which machines answer, and which clocks are off. Machines can be renamed, and a machine's address can be changed once every other machine has checked it can reach it there.
- **Update ARK and the App Machine by Machine**: Both are started from a machine's card, one machine at a time, so the servers on the others stay up. **Update ARK** is offered only for a machine whose ARK is behind Steam's latest build. Players on that machine are warned for its own warning time, and the card shows how the update is going.
- **Backup Copies on Another Machine**: In a mesh, each new backup of a server is also kept on the machine with the most free disk, so the latest backup survives the loss of the server's own machine. The machine holding copies lists them under Settings → Storage and can restore any of them as a new server.
- **Server Ports**: Each machine has ranges of game, query and RCON ports, in Settings → Server Defaults → Server Ports. New servers take the lowest free ports inside them, a port changed to one outside them is refused, and servers already outside them are listed. On Windows, **Open in Windows Firewall** adds the rules with one permission prompt and clears the blocks a cancelled Windows prompt left behind, so Windows no longer asks about each new server; the server page reminds you until it is done. On Linux the card shows the ufw and firewalld commands, and in Docker the ranges come from the Compose file. Each server's Firewall page now shows on Windows too, and checks its ports against the ranges.
- **Restart a Server**: The server page has a **Restart** button for anyone who can start and stop that server. Players are warned in chat as it counts down from the server's own warning period (at 15, 10, 5, 4, 3, 2 and 1 minutes for a 15-minute one), or **Restart now** skips the warnings, and a countdown can be cancelled until it ends.
- **Restart All**: A button in the sidebar restarts every running server in order, the start delay apart, which picks up mod updates. Players are warned for the time set in Settings → Updates, and in a mesh each machine restarts its own servers at the same time as the others.
- **Several Scheduled Restarts a Day**: A server's Automation page takes as many restart times as you like, with **Add a time**.
- **Change Settings While a Server Runs**: Settings can be saved while a server runs and take effect at its next restart. Each one saved since it started is marked **Next restart**, the page says how many, and RCON keeps using the password and port the server started with until then. Automation, Discord and Broadcasts settings, and the server's name, take effect at once.
- **Start Cerious AASM When This Computer Starts**: A switch in Settings → Server Defaults → Startup, for a machine nobody sits at. Servers set to start with the app start with it.
- **The Window Remembers Where You Left It**: The desktop window reopens at its last size and position, maximised if it was, and centred if that monitor is gone. The sign-in page has its own title bar, so the window can be moved and closed before signing in.
- **Dashboard and Sidebar**: The dashboard has a **Search servers** box, a machine filter in a mesh, and **Show all** on Server Uptime past its top ten. The sidebar gets a search box once there are 10 or more servers, and **Group servers by operator** in Settings → Server Defaults → Server List groups it by pool.
- **Users & Roles**: Each account is a card with its role, pool and last sign-in. A Machine Admin's machine, and whether they may update every machine, are set when the account is edited.
- **More Tooltips**: Buttons, icons and statuses explain themselves on hover, and a greyed-out button says why it is unavailable.

### Bug Fixes

- **The Activity Feed Lost Who Started or Stopped a Slow Server**: An action was credited to whoever asked only if it finished within 90 seconds, and ARK can take minutes to start, or two to stop. The name is now kept until the start or stop ends, including for servers that Start All queues.
- **Double-Clicking a Server With a Subtitle Did Not Rename It**: Only the name text took the double-click, and with an operator or machine shown under it, most of the row was the subtitle. A double-click anywhere on the row renames the server now.

### Changes

- **A Running Server Can Be Renamed**: The name is the app's label for the server, which is known by its id, and ARK takes its own Session Name, so the server no longer has to be stopped first.
- **New Servers Take Ports From the Server Ports**: Instead of ten ports up from the last server, through 25 sets, a new server takes the lowest free ports inside this machine's ranges (see Server Ports).
- **Easier-to-Read Secondary Text**: The grey used for descriptions and labels is lighter, for better contrast against the dark theme.

## [1.2.2] - 2026-10-05

A hardening release, and operator pools. The web interface's sign-in and permission checks, the desktop window and the code that writes files were audited and tightened, and a long list of faults in stopping, restarting, backing up and updating servers were fixed. An admin can now hand a group of servers and the people who work them to an operator, who runs that pool and nobody else's.

> **Upgrading.**
>
> - Everyone who uses the web interface signs in once more. Session files written by older versions are discarded (see Security).
> - The `headless:auth` and `headless:auth:custom` npm scripts are gone, because they carried fixed passwords. Use `npm run headless -- --auth-enabled --username=<name> --password=<password>`, or set `AASM_AUTH_ENABLED=true`, `AASM_USERNAME` and `AASM_PASSWORD`, which the app now reads whenever the matching flag is not given.
> - Docker: when you build the image yourself, `CURSEFORGE_API_KEY` is a build secret (`docker build --secret id=curseforge_api_key,env=CURSEFORGE_API_KEY .`) and `--build-arg` no longer has any effect. The Compose file needs Docker Compose 2.23.1 or newer, even if you only pull the published image.
> - Existing servers and accounts stay in the admin pool until an admin moves them. Nothing is reassigned on its own.
> - Built-in roles are written back to their defined permissions every time the app starts. A Server Manager loses Create servers and Delete servers. An Operator gains those, and can manage the server managers, attendants and viewers in their own pool. A custom role is left as stored. The new Attendant role is added, and a built-in role can be viewed but no longer edited.

### Security

- **Restored Web Sessions Could Act as Admin**: Sessions were saved without the account they belonged to, so after a restart every restored session read as the pre-accounts web login, which is an Admin. A Viewer, or a user since demoted or deleted, could act as Admin until they signed out. Sessions are now saved with their account and role, which is why older session files are discarded.
- **Users and Roles Could Be Used to Become Admin**: A role that could manage users could create or promote an Admin, take over a more powerful account, or hand out roles with permissions it lacked, and a role that could change settings could replace the web login or switch authentication off. Only an Admin can do these things now, and changing or deleting a user or role ends the affected web sessions at once.
- **Sign-In Attempts Are Rate Limited**: After ten attempts for one username from one address within 15 minutes, further attempts are refused with "Too many sign-in attempts" until the window passes. A successful sign-in clears the count.
- **The Web Login Password Was Sent to Browsers**: The settings reply and every settings broadcast carried the web login's password to each connected browser. They now say only whether a password is set, and a blank field keeps the stored one. In Docker the password is also off the container's command line, where any process could read it.
- **Other Websites Could Reach the Web Interface's Socket**: The WebSocket accepted connections from pages on any site, and with sign-in off such a page acted with the desktop owner's rights. Connections from another origin are now refused, so behind a reverse proxy the `Host` header (or `X-Forwarded-Host`) must be forwarded. The web server also no longer sends CORS headers, sends standard security headers, and its unused `/api/message` endpoint is gone.
- **The Desktop Window Had Direct Access to Node**: A script that got into the page could have run commands on your machine. The window is now sandboxed, reaches the app through a fixed set of channels, refuses to navigate away from it, and opens web links in your browser.
- **A Crafted Upload Name or Backup Type Could Write Outside the App's Folders**: The upload name of a backup import and the backup type both ended up in file paths. The name is now ignored, the type is limited to manual or scheduled, and server ids that are not plain ids (`../x`) are refused wherever they name a folder. Line breaks in a setting can no longer add lines to a server's INI files.
- **The Linux Dependency Installer Ran a Shell With Text From the Browser**: Package names from the request went into a `bash -c` command run as root. The installer now takes only names from its own list and runs the package manager directly, with no shell.
- **Plugin Downloads, Discord Webhooks and "Open Website" Are Restricted**: Plugin downloads must be https with at most five redirects, a Discord webhook must be a Discord webhook address, and the CurseForge "open website" button opens only https links.

### New Features & Improvements

- **Operator Pools**: An admin can hand a group of servers, and the people who work them, to an operator. The pool is that person: its name is theirs, and there is no separate name to set. An operator sees only their own servers and the accounts in their pool. They can add and delete those servers, run them, and add or remove the server managers, attendants and viewers who work them. They cannot see another pool, create other operators, or change application settings. A server manager or an attendant sees only the servers assigned to them. A viewer sees every server in their pool and cannot change anything. Admins see every pool. Status, the console, player counts and notifications for a server go only to the people who can see it, and the activity feed and player-count history follow the same rule.
- **Who Owns a Server**: A server's General tab has an Ownership section. An admin chooses the pool; an admin or that pool's operator chooses the server manager or attendant it is assigned to, who has to belong to the same pool. Users & Roles shows each account's pool. An operator who still has accounts or servers cannot be deleted. Someone a server is still assigned to cannot be deleted, moved to another pool, or given a role other than server manager or attendant until those servers are reassigned. Only an admin can move an account or a server from one pool to another.
- **Attendant**: A new built-in role. An attendant can start and stop the servers assigned to them, read the console and see who is connected. They cannot change settings, send commands, take backups or add servers.
- **The Dashboard and the Server List**: A server card shows the session name, the operator, the person the server is assigned to, and the address players connect to, with a copy control beside the address. "Admin" and "Not assigned" are not shown. The address is the host the panel was opened on and the game port; on localhost, a MultiHome address is used when one is set. The sidebar shows the same names, and that line is left empty when neither exists. Drag a server in the sidebar to reorder the list. A new server is added at the bottom. Add Server is offered only to an admin or an operator, and deleting or renaming a server follows the same permissions.

### Bug Fixes

- **A New Server Used the Same Ports as the First**: Every new server arrived on 7777, 27015 and 27020, so a second one could not run beside the first. A new server now takes the next free set, ten ports up (7787, 27025 and 27030, then 7797, and so on, through 25 sets). The peer port, always the game port plus one, counts as taken too. Saving a server onto a port another server already uses is refused, and the message names that server. When every set is in use, adding another server is refused until one is freed.
- **The Console Read Multi-Gigabyte Logs Into Memory**: Opening a server's console read the whole `ShooterGame.log`. Those files grow to several gigabytes, and the app's memory followed them past 10 GB. The console now reads the end of the file. Logs Proton writes as UTF-16 are read as text. A server counts as up only once it is advertising for join, which is when its RCON port is actually open, and a player typing a shutdown phrase in chat no longer counts as the server stopping.
- **Docker Would Not Start Again After a Crash**: A single-instance lock left in the container's config kept the next start from running. The entrypoint clears that lock before it starts the app.
- **The Whitelist Never Worked (Exclusive Join)**: Turning on "Enable Whitelist (Exclusive Join)" wrote the player list to `PlayersExclusiveJoinList.txt`, with a comment header, but the dedicated server reads `PlayersJoinNoCheckList.txt`, one EOS id per line, and only at startup. The switch also wrote `UseExclusiveList=true` to GameUserSettings.ini, which is not a key ARK reads and made the server refuse even listed players. The list is now written as bare ids to `PlayersJoinNoCheckList.txt` next to the server executable on every save and before every start, the INI key is no longer written and is removed from existing files, and the server is started with a single `-exclusivejoin` (one you typed into the launch parameters yourself is not doubled). `PlayersExclusiveJoinList.txt` in the instance folder remains the app's own copy. Confirmed on a Linux dedicated server: a listed account joins from a direct connection and the server browser, an unlisted one is turned away.
- **Linux Servers Shared One Whitelist**: On Linux a server without AsaApi ran the shared install's executable, and ARK reads the whitelist, config and logs from the tree that owns the executable, so every such server read the same `PlayersJoinNoCheckList.txt`. Each server already has its own copy of the binaries; Proton now runs that copy, as Windows always did, so each server reads its own list from its own folder. Worlds stay where they were.
- **"Shut Down Servers and Exit" Never Finished**: The stop request the interface sent had no handler behind it, so stopping from the interface or the exit dialog waited out its timeout. Stopping now saves the world, asks ARK to exit, waits up to two minutes, and only then terminates the process. The interface allows 3.5 minutes before it reports a failed stop.
- **The Exit Prompt Missed Starting Servers**: Closing the app while a server was still starting did not ask first. Starting servers now count as running and are stopped with the rest, and the dialog gives up after 150 seconds so the app can always close.
- **A Backup Retention of 0 or Blank Deleted Every Backup**: Cleanup now runs only for a whole number of at least 1, and the setting is limited to 1-50. Manual backups were also listed as created "now", so once they filled the limit the newest scheduled backup went first; backup times now come from the files.
- **Importing a Backup Under Its Original Name Broke the Server**: The import copied the archive's old `config.json`, so the new entry carried the original's id, and deleting it could delete the original server's files. Imports now start from a fresh config, report failures, and clean up after themselves.
- **Scheduled Restarts Could Loop and Killed Servers Without Saving**: A schedule set to "none", a weekly one with no days, or an invalid time counted as due at once and fired repeatedly, broadcasting to players each time. Those schedules now never fire, and a real restart goes through the graceful stop, so the world is saved and it is not reported as a crash.
- **Crash Detection Never Fired**: The interval was read as milliseconds instead of seconds, and a running server that died was recorded as a plain stop, so Discord and the activity feed never heard about it. A server that exits without being asked to is now reported as crashed and restarted when crash detection is on.
- **A Failed ARK Update Left Every Server Stopped**: Servers the updater had stopped stayed down when SteamCMD failed. They are now restarted whatever the outcome, and a failed attempt starts a one-hour cooldown before the next automatic try.
- **RCON Reconnect Storms and Mixed-Up Replies**: Two code paths connected RCON at once, a manual connect during a retry hung, and commands sent together could receive each other's replies. Each server now has one connect loop and its commands run one at a time.
- **Duplicate Log Lines After a Restart**: Every start added another reader on the server's log. There is now one reader per server, closed on restart.
- **Port Conflicts Went Unnoticed**: The game and query ports are UDP, but the check connected to them over TCP or HTTP, so a taken port looked free. They are now tested by binding UDP.
- **Servers the App Doesn't Manage Were Killed at Startup**: Each launch force-stopped every ARK process on the machine, including servers run by other tools. Cleanup now touches only processes started from the app's own install.
- **A Second Launch Killed the First One's Servers**: Starting the app while it was running ran that same cleanup against the running copy's servers. A second launch now brings the running window forward and exits without touching anything.
- **Long Backups and Installs Were Reported as Failed After 30 Seconds**: Every request from the interface gave up after 30 seconds while the work carried on. Backups and restores now wait up to 30 minutes and installs up to an hour.
- **Settings Were Lost or Saved on Every Keystroke**: The stat multiplier boxes, the map field and the web server port saved with each key press, so half-typed values were written. They now save when you leave the field or pick a value, after validation, and a save's reply no longer overwrites what you typed since.
- **Switching Servers Could Show or Save the Previous Server's Data**: A slow reply for the server you had left could fill the form of the one you switched to, and a save after that wrote the wrong data. Discord, broadcasts, plugins, the INI editor and backups now follow the selected server and ignore replies meant for another.
- **The INI Editor Could Save an Empty File**: If a file failed to load, saving wrote an empty one over it. Saving now waits for a successful load, and leaving with unsaved edits asks first.
- **INI Export Dropped Custom Lines and Rewrote Live Files**: Export regenerated the running server's INI files and lost lines added by hand. It now leaves the live files alone and keeps custom lines.
- **Edited Custom INI Lines Came Back**: A custom line changed in the INI editor could return with its old value on the next start, and on Linux a server could pick up another server's custom lines. Each server's custom lines now come only from its own files.
- **Copying Settings Between Servers Lost Mods**: A copy now brings the mod list and the structure decay period and delay, and no longer clears the target's mod settings when the source has none.
- **Config Files Could Be Left Truncated by a Crash**: Server, global, backup, login and session files are now written to a temporary file and renamed into place, where a crash mid-write could truncate a server's config and make the server vanish. A global settings or login file that can't be parsed is set aside as `<name>.corrupt-<time>` instead of being replaced by defaults.
- **A Save Folder That Couldn't Be Linked Split the World**: On drives that can't link it (exFAT, some network shares) the server started on a copy of its save that backups never saw. The start is now refused with a message.
- **The Web Interface Gave Up Reconnecting**: After 20 failed attempts the browser stopped trying until the page was reloaded. It now keeps retrying, up to 30 seconds apart and at once when the browser comes back online, and sends what you did in the meantime when the connection returns.

### Changes

- **Cancelling an Install or Update Works Between Phases**: A cancel that arrived between SteamCMD phases was ignored and the next phase started anyway.
- **A Backup Can Be Restored After a Crash**: Restore was refused unless the server was cleanly stopped. A server that crashed or failed to start is now accepted too, and is marked stopped first so crash detection cannot restart it mid-restore.
- **Starts Wait for SteamCMD**: While SteamCMD installs or updates the shared server files, starting a server, crash restarts included, is refused with a message instead of launching a half-updated install.
- **Unused Dependencies Removed**: Tailwind, PostCSS, Bootstrap, Font Awesome, node-fetch, ps-list, sharp, png-to-ico and the CORS middleware are gone, along with unused styles and the never-supported macOS packaging target.
- **Reverse Proxy Notes**: The [Docker guide](docs/DOCKER.md#behind-a-reverse-proxy) and the [troubleshooting guide](docs/TROUBLESHOOTING.md#behind-a-reverse-proxy) say what a proxy has to forward.

## [1.2.1] - 2026-09-28

### New Features & Improvements

- **Docker on Apple Silicon Macs**: A new `docker-compose.arm64.yml`, used alongside `docker-compose.yml`, runs the image on an Apple Silicon Mac through Docker Desktop's Rosetta emulation. The ARK server, SteamCMD and Proton are Intel and AMD only, so the override asks for the Intel image explicitly and has SteamCMD use its 64-bit build; the 32-bit one crashes under emulation. The container also switches to the 64-bit build by itself when it detects Rosetta. The [Docker guide](docs/DOCKER.md) has the steps.

- **Unraid and Host Folders**: The container can now keep its data in folders on the host, such as Unraid's appdata share, instead of Docker volumes. Set `PUID` and `PGID` to the user and group that should own them (`99` and `100` on Unraid) and, optionally, `UMASK`. On startup the container takes on those IDs, gives them ownership of everything in the data and config folders, including nested folders and anything mounted inside them, and runs the app as that user. It only changes files whose owner is wrong, so restarts stay quick. Without `PUID` and `PGID` nothing changes for existing Docker volumes.

### Bug Fixes

- **"Permission Denied" With Host Folders**: Mapping the data or config folder to a folder on the host, as Unraid does, stopped the app at startup with `EACCES: permission denied`. The app ran as a fixed user the host knew nothing about, so it could not write to folders the host had created as root or as its own user. See Unraid and Host Folders above.
- **Installing the ARK Server Failed on Linux and in Docker**: The SteamCMD download Valve publishes for Linux contains a 2018 bootstrapper, and on first run that bootstrapper updates itself from `client-download.steampowered.com` and nowhere else. That host no longer resolves, so SteamCMD never finished setting itself up, and every attempt to download the ARK server failed with "Failed to download." When the first-time update does not complete, the app now downloads SteamCMD's current packages from the host the updated SteamCMD uses, checks each one against Steam's published checksum, and unpacks them itself. If that fails too, the install stops with a message saying why, instead of reporting SteamCMD as installed.

## [1.2.0] - 2026-09-27

Cerious AASM now runs in Docker. The image serves the same web interface as a headless Linux
install, works on a Linux server or on Windows and Mac with Docker Desktop, and keeps every
server, save and account in Docker volumes so it can be updated without losing anything. The
Firewall page understands the container's networking, and headless and browser installs are
now told when a new version is out.

> **Upgrading — headless installs started with `--password`.** The password given on the
> command line (or `AASM_PASSWORD` in Docker) is now the admin login for that install, and it
> is applied again every time the app starts. It used to create the first account once and
> then step aside. That account can no longer have its password changed or be deleted from the
> app, so the command line is always a way back in. Everyone else can still be given their own
> account, with its own password, under Settings → Users & Roles.

### New Features & Improvements

- **Docker Image**: Tagged releases now publish `ghcr.io/ryoucerious/cerious-aasm`, with the CurseForge key for mod browsing built in. Download `docker-compose.yml`, run `docker compose up -d`, and open the web interface on port 3000; the ARK server files, SteamCMD and Proton are installed into a volume the first time you install the dedicated server. Sign-in, the web port and the port ranges are all set in a `.env` file next to the Compose file, and updating is `docker compose pull` followed by `docker compose up -d`. The About page reports the platform as Linux (Docker). The new [Docker guide](docs/DOCKER.md) covers installing, configuring, networking, updating and troubleshooting.
- **The Firewall Page Knows About Docker**: Inside the container, ufw commands do nothing, so the page no longer offers them. With the default published ports it lists the ranges Docker opens for game, query and RCON ports, checks each of the server's ports against them, and flags any that fall outside, including the peer port, which is always the game port plus one and is easy to push out of range by accident. It also explains that Docker's own firewall rules take precedence over ufw on a Linux host. The ranges come from `AASM_GAME_PORTS`, `AASM_QUERY_PORTS` and `AASM_RCON_PORTS`, which Compose uses both to publish the ports and to tell the app, so the page always matches what is actually open. On a Linux server, `docker-compose.host.yml` switches to host networking instead, and the page goes back to host firewall commands with a note to run them on the host.
- **Headless and Browser Installs Hear About New Versions**: A headless install used to skip update checks altogether. It now asks GitHub for the latest release, and when there is a newer one the version mark in the sidebar opens the steps to apply it: pull the new image in Docker, or install the new package on a Linux server. Neither downloads or restarts anything on its own.
- **Updating the Desktop App from the Sidebar**: The banner across the top of the window is gone. The version mark at the foot of the sidebar is now where an app update happens: click it to download, watch the percentage while it downloads, and click again to install. If a download fails, the mark says why and a click tries again. In a browser, where the app cannot update itself, the same mark explains where to do it instead.
- **Recent Activity Opens Where You Are**: Asking the notifications bell for the full activity feed used to navigate away to the Dashboard. It now opens in a panel over the current page, with a button to clear the feed.

### Bug Fixes

- **"Update Available" After Updating the ARK Server**: Updating the dedicated server from Settings went through the installer, which never told the update checker the installed build had changed. The ARK Installation page then showed the new build next to "Update available" for up to fifteen minutes, until the next check. The page now compares the installed build against Steam's every time it opens, and again the moment an install finishes, and the update badge on ARK Installation clears at the same time.
- **The Install Window Opened Behind Settings**: Starting an ARK server install or update from the settings panel opened its progress window underneath the panel, where it could not be seen. Windows like it now open above the panel.
- **Sign-In Failed After Restarting the Container**: After the container restarted, signing in could fail with "The user database is in use by another running instance" and keep failing on every later restart. The database records which process owns it, and process numbers start over in every container, so the old owner's number came back as a different process, or even a thread of the Electron launcher, and the app refused to clear a lock nobody held. Ownership is now checked by the process's start time as well as its number, so a restart clears the stale lock by itself.
- **Downloading the ARK Server on Linux**: SteamCMD on Linux could be refused the download outright, because ARK's dedicated server only exists for Windows and SteamCMD asks for the Linux version by default. It now asks for the Windows depot. A failed download could also leave Steam's manifest marked as broken, after which every retry failed within seconds; that manifest is now cleared before the next attempt, and the files already downloaded stay put.
- **Servers Exiting Right After Launch on Linux**: Under GE-Proton, a server could start and exit a moment later. Proton launched it through the Steam client, which is not there on a server or in a container, and a second temporary display was torn down while the game was still starting. Servers now launch through Wine directly, on the display that is already running, and Proton waits for the server to exit.
- **RCON Port Left in Use After a Crash**: When a server crashed, or its launcher exited before the game did, Wine and ARK processes could keep running in the background and hold the RCON port, so the next start could not connect. Those leftover processes are now stopped whenever a server exits. A server that exits cleanly while still starting is also no longer reported as a crash.
- **Missing Sound Library Reported on Debian and Ubuntu 22.04**: The system requirements check looked specifically for Ubuntu 24.04's renamed sound library, so it failed on Debian Bookworm and Ubuntu 22.04 even though the library was installed. It now accepts either name, while still catching the empty placeholder package on Ubuntu 24.04 that caused the original startup crash.

## [1.1.2] - 2026-09-16

### Bug Fixes

- **The Dashboard Could Lock the App Up on Mechanical Drives**: The System Resources panel read disk usage by starting PowerShell every five seconds, and each reading held up everything else the app was doing until Windows had finished starting it — a few hundred milliseconds on an SSD, and seconds on a mechanical drive with a server running on it. Nothing waits on these readings any more, and none of them start PowerShell: capacity is read once and free space comes from `dir` after that, so a running app no longer starts some seven hundred PowerShell processes an hour. A reading that fails is left alone for a minute rather than retried every five seconds, so a struggling drive is not asked again while it is still busy. The disk figure now refreshes once a minute; processor and memory continue to update every five seconds.
- **Per-Server Processor and Memory Took Two Lookups**: Processor time was read through PowerShell and memory through `tasklist`, on separate timers. Both now come from one `tasklist` call — about seven times cheaper than the PowerShell it replaces — so a running server is measured with half as many processes as before.
- **Memory Readings on Non-English Windows**: A server's memory use was read assuming a comma between the thousands, so on Windows set to a language that groups digits differently the figure could come out wrong or missing. Any grouping is now accepted, as is any display language for the disk readings.

## [1.1.1] - 2026-09-15

### Bug Fixes

- **Crop Growth Speed and Other Rates Were Never Applied**: `CropGrowthSpeedMultiplier`, `CropDecaySpeedMultiplier`, `DinoHarvestingDamageMultiplier`, `PlayerHarvestingDamageMultiplier`, tamed-creature food/torpor drain, custom recipe settings and the `b*` PvE, creative, respec, corpse-locator and singleplayer-settings toggles were written to `GameUserSettings.ini`, where ARK ignores them. They now go to `Game.ini [/script/shootergame.shootergamemode]`. In the other direction, Server PvE, Hardcore, No HUD, voice/proximity chat, gamma, flyer carry, max tames, mate boost and the transfer prevention flags were misfiled in `Game.ini` and now go to `GameUserSettings.ini [ServerSettings]`.
- **Misspelled INI Keys**: Player/Dino Damage and Resistance were written as `PlayerCharacterDamageMultiplier` etc.; ARK reads `PlayerDamageMultiplier`, `PlayerResistanceMultiplier`, `DinoDamageMultiplier` and `DinoResistanceMultiplier`. Disable Weather Fog, Disable Structure Decay PvE and Extra Structure Prevention Volumes lost their bogus `b` prefix, and Max Structures In Range now writes `TheMaxStructuresInRange`. Stale lines under the old names are removed from existing INI files on the next start.
- **Flyers Ridable In Caves**: this is a launch flag, not an INI key, so the server is now started with `-ForceAllowCaveFlyers` when it is on.
- **PvE Mode Toggle**: `bPvE` is not an ARK key; it now writes `ServerPVE=True`, matching what the launch arguments already did.

## [1.1.0] - 2026-09-12

A rebuilt interface and real accounts. The app opens on a Dashboard showing every server at
once; the server page's tab strip became sidebar navigation with a URL per page; Settings
moved into a drawer whose sections are grouped by what they change; and the web interface is
now governed by user accounts and roles rather than a single shared password.

> **Upgrading — how people sign in has changed.** The single web username and password are
> gone; the web interface is opened with an account now. An existing single login is turned
> into an Admin account the first time this version starts, and nothing else is needed. If
> authentication was switched on without a password ever being set, there is nothing to
> migrate and nobody can sign in until an account exists: create the first one in the desktop
> app under Settings → Users & Roles, or, on a machine with no screen, start once with
> `--auth-enabled --username=<name> --password=<password>` to create it. The desktop app
> itself never signs in — it owns the machine, as before.

### New Features & Improvements

- **Multiple Users and Roles**: The web interface now has real accounts, stored in a SQLite database at `<config>/data/users.db` owned by the desktop process. Four roles ship built in — Admin, Server Manager, Operator and Viewer — and custom roles can be built from eighteen permissions covering servers, RCON, players, backups, mods, automation, installation, settings and account management. Manage them under Settings → Users & Roles. The desktop app continues to run as the machine owner and never signs in; accounts govern web access. An existing single web login is migrated into an Admin account on first run.
- **Permissions Are Enforced on the Message Bus**: Every channel now declares the permission it needs, checked in one place before any handler runs, and unclassified channels are refused rather than allowed. Two long-standing holes are closed with it: the WebSocket endpoint accepted connections without checking the session cookie, so a browser could call any channel without signing in; and replies were broadcast to every connected client rather than the one that asked.
- **Activity Feed Moved into the Database**: Recent Activity is recorded server-side and shared by every client, so a scheduled backup or an overnight crash is still there afterwards. Actions are attributed to the account that performed them. Player-count history moved to the same database.
- **Custom Window Chrome**: The desktop window is frameless and draws its own title bar, with the minimise, maximise and close controls built into the top bar. Closing still runs the "servers are running" confirmation.
- **Settings Moved to a Drawer**: Settings open over the current page instead of navigating away, and the sections are grouped by what they change — ARK Installation, Server Defaults, Updates and Storage under Server; Users & Roles and Web Server under Access; Appearance and About under Application.
- **Accounts Replace the Single Web Login**: The Web Server settings no longer ask for a username and password. Turning authentication on now points at Users & Roles, where each person gets their own account, and an install that still has the old single login keeps it working as a fallback.
- **A Failed Sign-In Says What Happened**: The login page showed "Invalid credentials" as a line of small red label text. It now reads as a proper notice — "Incorrect username or password. Please try again." — with its own wording for a server that is unreachable, a rejected request, or too many attempts. Which of the two was wrong is still not said, so the page cannot be used to discover usernames.
- **Settings Reads as One Thing**: The nine sections had grown five different layouts between them — one with its own card chrome and uppercase headers, others with bare form groups, inline styles and no titles at all. They are all built from the same three pieces now: a titled card, a line of explanation under the title, and the controls. The panel carries one footer at its foot on every section, with the Discord link and the copyright.
- **Every Server Page Introduces Itself the Same Way**: The opening title and description on each page ran the full width through an inline style repeated on thirteen files — or, on the pages that had just been rebuilt, not at all, so one of them sat at a third of the width. It is one class now, and the introduction and the sections below it measure the same width with the same gap between them on every page.
- **The Console and Players Pages Match the Rest**: Both sat outside the panel the other server pages use and led with a heading that folded the content away. They now open in the same panel with the same toolbar, page introduction and titled sections as Whitelist, Mods and the configuration pages, and nothing folds. RCON keeps its command box and Send button in view, disabled with a line saying why until the server is running and RCON has connected.
- **Authentication On With No Accounts Is Flagged**: Turning on authentication for the web server while no accounts exist means nobody can sign in. The Web Server settings now say so, with a link to Users & Roles.
- **Sign-In Page Carries the App's Logo**: The login card leads with the Cerious-AASM mark rather than text alone.
- **Session Name on the Server Cards**: A card shows the name players see in the server browser, under the map artwork, whenever it differs from the name the server has here. In the list layout it gives up its width before the stats do and steps out on a narrow window rather than being run over.
- **The Selected Server Matches the Selected Page**: It carries the same accent mark down its left edge, and navigation rows and server rows are now the same height, so the two read as one kind of thing.
- **The Welcome Card Shows Its Artwork**: The gradient wash across the photograph is gone. The greeting and the fleet totals carry their own contrast instead — white type with a shadow, and tiles on their own dark ground, which measures 6.9:1 for the numbers and 5.8:1 for the labels even over the brightest part of a map image.
- **Copyright Sits at the Foot of the About Page**: It runs from 2025 to the current year.
- **A Link to the Discord**: The About page carries a link to the Cerious-AASM Discord, and links in the app now open in the OS browser rather than inside the app window, which has no address bar or way back.
- **A Waiting App Update Shows in the Sidebar**: When a new version of the app is ready, an amber download mark appears beside the version at the foot of the sidebar, so it is visible without the banner across the top.
- **The Dashboard Greets the Signed-In Account**: The welcome line uses the account's name instead of the legacy configured username.
- **About Page Trimmed**: The hand-maintained feature list is gone; System Info now has the page to itself.
- **The App Draws Its Own Tooltips**: Hovering anything with a tooltip now shows a styled bubble that follows the theme, appears after a short pause, points at what it describes and flips below when there is no room above — in place of the browser's own, which arrived late and could not be styled. It applies to every existing tooltip in the app at once, and the text it takes over becomes the element's accessible name where there was none.
- **Role Permissions Are Switches**: The eighteen permissions in the role editor are toggles now rather than checkboxes, matching the switches used elsewhere in Settings.
- **Server Cards Slide When the Layout Reflows**: Narrowing or widening the window changes how many cards fit per row, and the cards used to jump to their new places in one frame. They now slide, measured before and after the reflow so each one animates from where it actually was. Only a change in the number of columns animates — resizing within one column count keeps following the window edge — and a drag in progress or a reduced-motion preference leaves the layout alone.
- **My Account**: A new Settings section shows who is signed in, their role, how many permissions it carries and the last sign-in, and is where an account changes its own password. It is reachable from the user menu's User Settings, and replaces the "Change my password" button that used to sit on the Users & Roles page.
- **ARK Installation Page**: Renamed from "Server Installation" and rebuilt to show the installed build, the latest available build, when they were last compared, and where the server is installed.
- **Online and Offline Everywhere**: Server status now reads Online, Offline, Starting, Queued, Stopping, Crashed or Error consistently across the dashboard, sidebar, console and server header.
- **Dashboard**: The app now opens on a Dashboard that shows every server at once — a welcome banner with fleet totals (servers, online, offline, players), a card per server with map artwork, status, players, uptime, CPU, memory and a 24-hour player sparkline, plus Start/Stop and Console buttons and a menu for Configure, Backups, Force stop and Delete. Cards can be filtered, sorted, switched between grid and list, and dragged to reorder (which also reorders the sidebar). Alongside: Quick Actions (Start All, Stop All, Create Backup, Update ARK Server, Add Server, Settings), a System Resources panel (host CPU, memory and disk), a Recent Activity feed, a Player Activity chart for the last 24 hours and a Server Uptime chart.
- **Top Bar**: Brand, a global search box (Ctrl+K) that jumps to servers or pages, a theme toggle, a notification bell backed by the activity feed, and a user menu showing the signed-in account with User Settings and Sign out.
- **Sidebar Navigation**: The Server page's tab strip is gone. The sidebar now lists Dashboard, the servers (still drag-to-reorder, double-click-to-rename, delete, start/stop all, add), and the selected server's pages — Console, Players, Configuration (General, Rates, Structures, Stat Multipliers, Miscellaneous, Cluster, or the INI editors in Expert Mode), Mods, ArkApi, Whitelist, Automation, Broadcasts, Discord, Firewall (Linux) and Backup — then Settings at the foot of the sidebar, where it replaces the old branding block. Every page has its own URL (`/server/<page>`), so reloads and the back button keep your place, and `/settings/<tab>` deep-links a settings section.
- **Server Header**: Every server page now carries a persistent header with the server's name, map, status, ports, RCON state, live players/uptime/CPU/memory and the Start / Stop / Force buttons. The Players page (online player list) is now reachable from the sidebar and works in the web UI as well as the desktop app.
- **Host and Per-Server Metrics**: The backend now reports host CPU, memory and disk usage (`get-host-resources`), per-server CPU usage (`server-instance-cpu`, sampled every 10 s) and the process start time for uptime, and records player counts once a minute for 24 hours (`get-player-history`, persisted to `player-history.json` in the config directory).
- **Map Artwork**: Server cards and the server page header show a background image for the selected map from `src/assets/background` (The Island, Scorched Earth, The Center, Aberration, Extinction, Ragnarok, Valguero, Genesis, Lost Colony, Astraeos); maps without an image keep a per-map gradient.
- **Navy Dark Theme**: The dark palette moved from neutral grey to a navy tint to match the new design; every token kept its place in the lightness ramp so existing panels still read the same. The light theme is unchanged apart from the new tint tokens.

### Bug Fixes

- **The Web UI Was Empty Until a Reload**: The server list and the activity feed are asked for once as the app starts, and in a browser that request can be made before the socket carrying it is open — the moment just after signing in, or while a dropped connection comes back — so it went nowhere and the page stayed empty until a refresh. Both are asked for again whenever the connection comes up.
- **The Player Activity Chart Tidied**: It drew an empty grid before anything had been recorded, crowded eight hour labels along the axis with the outer two half cut off, and marked the line it stands on with the same dashes as the guides above it. It now says when there is nothing to plot, spaces six labels inside the chart, and draws its baseline solid.
- **ARK Update Notices Filled Recent Activity**: The update poll repeats its announcement on every check while an update is outstanding, and each one became a new entry. They are no longer recorded; a waiting update is shown by the mark beside Settings in the sidebar and on the ARK Installation page.
- **Console Output and the RCON Box Ran Narrow**: Both sat in a single column of the three-column grid the server pages lay out in, so the log filled about a third of its card. They span the card now, as does the players table and the row above it.
- **The Notification Count Sat Over the Bell**: The unread badge was as tall as the icon it marked. It is a compact pill in the corner of the glyph now, at about two-thirds the icon's height.
- **An Empty Table's Icon Sat Above Its Message**: "Server is offline" and the glyph beside it were inline content on different baselines; they share a line now, centred together.
- **Scrollbars Were Invisible in the Light Theme**: The thumb was a fixed white, which disappeared against the pale surfaces. It follows the theme now — light on dark, dark on light.
- **Dragging a Server in the Sidebar Looked Broken**: The row being carried is a copy attached to the page body, outside everything that styled the original, and it referred to two colour tokens that do not exist — so it dragged as unstyled text. It now looks like the row it came from, and the gap it leaves behind is an outlined space rather than a ghost.
- **A Role's Description Ran Into Its Name**: The "Built-in" badge is a bordered, padded inline box, which does not add to the height of its line, so it hung over the description underneath it.
- **An Empty Role List Says Why**: Adding a user when the roles could not be read showed a dropdown with nothing in it. It now says the roles could not be loaded and that another copy of the app probably has the database open.
- **Server Notifications Do Not Say "Server" Twice**: "Server Ragnarok started" is now "Ragnarok started", and likewise for force stops, crashes and the stopping notice.
- **Readable Text Throughout Both Themes**: Every piece of text in the app was measured against the colour actually painted behind it. The light theme's brand and status colours are a step darker, so a link, a selected item or a coloured label now reads on a pale panel and white reads on a filled button. The dark theme gained separate fill colours for filled controls, where white on the bright sky blue was only 2.8:1, and its secondary text is a shade lighter for hints and count badges on raised panels. Both themes now clear the WCAG AA threshold on every screen, with text on map artwork the only deliberate exception.
- **"Update Available" Was Near-Black on Yellow**: The ARK Installation status badge used a solid saturated fill, which forced dark text to stay legible. It now uses the same soft tint as the rest of the refreshed UI: amber text on a pale amber pill, green when up to date, red when the server is not installed.
- **Dropdown Lists Were Cut Off Inside Modals**: The shared dropdown drew its options inside the panel that contained it, so a modal or drawer that hides its overflow clipped the list — the Clone From list in Add Server showed only its first rows. The list is now positioned against the viewport and flips above the field when there is no room below.
- **Update Dot Beside ARK Installation Was a Squashed Blob**: The "update available" marker in the settings list was a circle with an exclamation mark inside, which as a flex item was squeezed out of round while the character never showed at all. It is a small amber dot now, sitting at the end of the row.
- **Account and Role Tables Split Their Width Evenly**: Both tables laid out fixed with no column widths, so every column took an equal share — a short username sat in a column several times the width of its text, while a role's description was squeezed into a narrow strip five lines deep. Columns size to their content now, and the leftover width goes to what you read down the list: the name and role for accounts, and the role column, which carries the description, for roles.
- **Start Stretched Across the Server Cards**: The first button in a card's action row grew to fill the width. Start and Console now sit at their own size, with the menu button at the far end.
- **A Headless Machine Can Create Its First Account**: A server with no screen has no window to add an account in, so starting once with `--auth-enabled --username=<name> --password=<password>` now creates that account as an Admin. Starting with authentication on and nothing to seed from says so in the log and keeps the interface locked rather than open.
- **Dialogs Opened From Settings Were Pushed Off the Screen**: The settings drawer slid in on a CSS transform, which makes it the reference point for every fixed-position element inside it — so the dialogs opened there, and the dropdown lists inside those dialogs, were positioned off the side of the window. The role list when adding or editing a user was the visible casualty: the field opened, and nothing appeared. The drawer now slides without a transform, and floating lists measure from whatever they are actually positioned against.
- **Signing In Left You on the Login Page**: The route guards asked for the app configuration over the WebSocket, which is still reconnecting in the moment right after a sign-in, so the guard failed and sent you back. Both guards now ask the server over HTTP, and the login page waits for the connection before handing over — which also fixes the empty dashboard that needed a refresh to populate.
- **Nobody Could Sign In to the Web Interface with an Account**: The login route checked for the old single username and password before it ever looked at the accounts, so an install that uses accounts — which is the point of them — answered every sign-in with "Authentication configuration error". Accounts are checked first now, the single login is an optional fallback, and a wrong password is a plain rejection rather than a server error. Two related gaps went with it: running headless with `--auth-enabled` and no `--password` used to exit, and setting `AUTH_ENABLED` without a password silently left the interface open — both now enable authentication with accounts as the way in.
- **"Connection Lost" Instead of the Login Page**: A browser with no session had its WebSocket refused and kept retrying, so the app sat on the connection-lost screen with no way to reach the login form. A refusal for want of a sign-in now sends you to the login page, and signing in opens a fresh connection instead of waiting for a retry.
- **Clearing Recent Activity Left an Entry Behind**: Clearing the feed recorded "Activity history cleared" as its first new entry, so it was never actually empty. It is now.
- **Window Buttons Were Short of the Bar**: Minimise, maximise and close sat in a row that centres its contents, so they were only as tall as their glyphs — the close button's red hover was a short block floating in the middle of the title bar rather than filling it. They now run the full height of the bar and hold their width when the bar is tight, instead of shrinking and leaving a gap at the window edge.
- **Dialog Buttons Pushed Off the Bottom**: A long form — the role editor, most of all — made its dialog taller than the window, which centred it past both edges and left Cancel and Save jammed against the bottom. A dialog is now capped at the window height, its content scrolls, and the button row stays pinned in view at the foot of it.
- **Server Card Menus Were Clipped by the Card**: The "..." menu on a dashboard card was cut off at the card's edge, which hides its overflow for the map artwork. It now floats free of the card and follows its button when the page scrolls.
- **Server Stats Were Unreadable in List View**: In the list layout each of the four stats got a quarter of the leftover width and ellipsed to a character or two ("0. P."). They now take their natural width and wrap, and the sparkline gives up its space first.
- **Empty-State Icon Colour Leaked Onto a Button**: The muted grey for the icon in an empty Servers or Users list also applied to the icon inside the "Add" button below it, painting it grey on a blue fill.
- **Filled Buttons Were Unreadable in Light Mode**: Primary, danger and success buttons, the install progress bar and two badges took their text colour from `--text-strong`, which is near-black in the light theme, so they rendered dark text on a saturated fill. They now use `--text-on-accent`, which is white in both themes.
- **"Database Is Locked" After an Unclean Shutdown**: The SQLite driver takes its lock by creating a `users.db.lock` directory, so a process killed mid-write left it behind and every later read and write failed. The database now records the process that owns it, and a run that finds a lock clears it only when that process is gone, backing off instead when another instance is genuinely using the file.
- **Live Player Counts Never Reached the UI**: The player-polling broadcast sent `count` while the renderer read `players`, so the count shown for a running server only updated on a full page load. The broadcast now carries both.

## [1.0.21] - 2026-09-10

Adds a MultiHome bind address for servers reached over a VPN or tunnel, and repairs two
settings that silently did nothing — a structure toggle written to the wrong INI file, and
toast text that was invisible in the light theme. SteamCMD no longer installs itself
through a shell.

### Bug Fixes

- **Toast Messages Were Unreadable in Light Mode**: ngx-toastr renders each toast with its `toastClass` (`ngx-toastr`), never a `.toast` class, so the app's `.toast` rule — which set the themed text colour — matched nothing and had in fact never applied. The library's own `.toast-container .ngx-toastr { color: #FFFFFF }` decided the text colour instead. The per-type rules did theme the background, so light mode ended up with white text on a near-white surface at 1.07:1 contrast. Toast text now resolves to the theme token (12.56:1 in light, unchanged in dark). The close button's white text-shadow, which haloed the themed glyph, and the library's hard-coded white on toast links are fixed alongside it.
- **"Disable Structure Placement Collision" Did Nothing**: `bDisableStructurePlacementCollision` was written to `GameUserSettings.ini` under `[ServerSettings]`, but ARK reads it from `Game.ini` under `[/script/shootergame.shootergamemode]` — so the toggle had no effect on the server. Editing `Game.ini` by hand did not work either: the key is app-managed, so the hand-added line was stripped and re-added to `GameUserSettings.ini` on the next launch. It is now written to `Game.ini`, and the stale `GameUserSettings.ini` entry is cleaned up on the next start.

### New Features & Improvements

- **SteamCMD Is Downloaded and Extracted In-Process, Not Through a Shell**: Installing SteamCMD shelled out to fetch and unpack the archive — `powershell.exe -Command Invoke-WebRequest` and `Expand-Archive` on Windows, `bash -c curl` and `bash -c tar` on Linux — and scraped progress percentages out of a pty. The download now streams through `axios` and the archive is unpacked with `adm-zip` (Windows) or `tar` (Linux), all in-process. No shell is involved, so antivirus no longer sees the `powershell.exe … Invoke-WebRequest` download-cradle pattern, and the install no longer depends on curl/tar being on PATH. Progress comes from the response's `Content-Length` rather than dividing by a hardcoded 5 MB guess. Cancel still works: an in-process install registers an `AbortController` that `cancelInstaller` aborts. The ARK server and SteamCMD app installs were already spawned directly and are unchanged.
- **MultiHome IP Is Now Configurable**: `MultiHome=0.0.0.0` was hardcoded onto the launch command line so each instance would bind its own sockets. That binds every interface, which broke setups that route player traffic through a VPN or tunnel (ZeroTier, WireGuard) to a VPS — the server advertised the host's own address and players could not connect. Server Settings → General → Network Settings now has a **MultiHome IP** field. Leave it empty to keep the previous behaviour of binding all interfaces; set it to the address of the interface players reach the server through. Only dotted-quad IPv4 is accepted, since the value is interpolated into the `?`-delimited launch URL; anything malformed is rejected in the UI and falls back to `0.0.0.0` at launch.

## [1.0.20] - 2026-08-19

Adds a light theme, and repairs a restore path that could delete the shared ARK
installation. The test suite is green again and now gates releases.

### Bug Fixes

- **Restoring a Backup Deleted the Shared ARK Installation (Servers Then Refused to Start with "Could not detect log file")**: Since binaries were isolated per instance, a server folder is mostly junctions into the shared install — `ShooterGame/Content` (~70 GB), `Engine`, `Win64/RedpointEOS`, `ShooterGame/Plugins`. The restore path cleared the instance folder using `stat()`, which follows a junction and reports it as an ordinary directory, so the recursive delete walked *through* the junctions and unlinked the real game files. One restore stripped the shared installation, after which **every** server on the machine failed to launch. Because ARK aborts before creating `ShooterGame.log`, the only symptom users saw was `Could not detect log file for this server instance`. Clearing an instance now uses `lstat()` and removes junctions without following them, and the recursive delete uses `fs.rm`, which never traverses a link. The same unsafe delete in the backup-import cleanup path has been fixed. Affected installations need the ARK server reinstalled/verified once; no save data was touched.
- **Servers Started Even When Their Game Files Were Missing**: Start-up only checked that `ArkAscendedServer.exe` existed. That file is a real per-instance copy, so it survives even when every game folder around it is gone — AASM launched a server that could not possibly run and reported nothing useful. The launch tree is now verified after the instance structure is prepared, and a start is refused with a message naming the missing folders and pointing at Install/Verify, distinguishing a broken shared installation from a broken instance.
- **No Crash Diagnostics on Windows**: `stderr` was captured to a per-instance `stderr.log` on Linux only; on Windows it was discarded, so a server that died during startup reported "No stderr output captured." stderr is now captured on every platform, and the inherited file descriptor is released after spawn instead of leaking once per start.
- **Scheduled Backups Failed Silently**: When an automatic backup failed, the error went to the console only — from the UI an enabled schedule and a schedule failing every single run were indistinguishable, which users reported as automatic backups not running. Failures now raise a toast and a line in the server's log view.
- **One Bad Instance Disabled Every Later Instance's Backup Schedule**: Schedule restore on startup ran all instances inside a single `try`/`catch`, so one unreadable or malformed `backup-settings.json` aborted the loop and left every instance after it unscheduled. Each instance is now restored independently, and a missing or malformed backup time falls back to 02:00 instead of throwing.
- **Backups Archived ARK Log Files**: Isolation moved each server's `ShooterGame/Saved/Logs` inside the instance folder, so backups began sweeping it up. ARK logs grow to several GB and every file is read fully into memory while building the archive, bloating backups and risking failure of the whole run. The instance log directory is now excluded; saves, config and plugins are unaffected.
- **Server Join Password Was URL-Encoded**: The 1.0.15 fix that stopped URL-encoding passwords was only applied to `ServerAdminPassword`; `ServerPassword` was still encoded. ARK does not URL-decode command-line values, so a join password containing a space or a character like `!` reached the server percent-encoded and no player typing the real password could connect. The raw value is now passed, matching the admin password and the RCON client.

### New Features & Improvements

- **Light Theme**: The app can now run light or dark, selected under Settings → General → Appearance. The choice follows your operating system by default and is stored per device, so the desktop app and each browser you open the web UI in can differ — a display preference belongs to the screen you are looking at, not to the server. The theme is applied before the first paint, so there is no flash of the wrong colours on launch.
- **Colours Are Now Themeable Tokens**: Every colour in the app resolved from a hard-coded hex value scattered across a 3,700-line stylesheet and 49 inline template styles, which is why theming was not possible before. All 254 of them now resolve through CSS custom properties defined in one place (`src/styles/_theme.scss`). The dark theme is unchanged — every distinct original colour kept its own token holding its exact original value, and a compiled diff of the dark output against the previous stylesheet is part of how that is verified. The light palette is derived from the dark one so the two share an ordering and hierarchy, and every text/surface pair is checked at WCAG AA. Because a light UI cannot separate panels using the very subtle background steps the dark theme relies on, cards get an explicit outline in light mode only.

### Testing & CI

- **Test Suite Is Now Green and Gates Releases**: 64 tests across 7 Electron suites had been failing, so the suite gave no usable signal, and CI never ran tests at all — it only packaged and published. All 97 suites (1,512 tests) now pass, and a new `Tests` workflow runs the Electron suite on Windows and Linux plus the Angular suite, on every push to `main`, every pull request, and as a required gate before a tagged release is packaged. Several red suites were hiding real defects (the server-password encoding above) or asserting behaviour that had since changed deliberately; those assertions were brought in line with the current design and documented so the intent is not lost again.

## [1.0.19] - 2026-08-13

### Bug Fixes

- **Auto ARK Update Stuck on One Server in "Stopping"**: Cluster auto-update could hang after SteamCMD because a single instance's RCON `SaveWorld`/`DoExit` never returned (no command timeout), and the 5-minute stop safety net only sent `SIGKILL` + set in-memory `stopped` without broadcasting UI state, clearing the process table, disconnecting RCON, or using Windows `taskkill /T` / Linux process-group kill. RCON commands now time out; stop-timeout and pre-SteamCMD checks use a full `forceKillServerProcess` cleanup that broadcasts `stopped`; Install/Update stays disabled while any instance is `stopping`.
- **Headless Linux Crash Before Startup (`GtkStyleContext` / no display)**: On servers with no X11/Wayland display, Electron can abort in native GTK init *before* any JavaScript runs — so the in-process `xvfb-run` re-exec never had a chance (reproduced on Debian 13 with 1.0.11). Packaged Linux builds now install a shell entrypoint (`afterPack` + `linux-electron-wrapper.sh`) that starts `xvfb-run` before the Electron `.bin` when `--headless` is used without a display. Plain `cerious-aasm --headless` works; manual `xvfb-run` remains supported for older builds.

## [1.0.18] - 2026-08-11

Repairs per-instance isolation. Since instances began launching from their own folder, ARK resolved
everything path-relative — binaries, config, saves, logs, whitelist — against that folder, while AASM
was still writing to the shared install. Servers either refused to start or started as a default
server that ignored their settings. Existing instances repair themselves on the next start, and no
save data is moved.

### Bug Fixes

- **Isolated Instances Missing Game Folders ("EOS SDK could not be found", "Failed to load Discord Partner SDK third party library")**: The per-instance binary isolation added in 1.0.17 built each instance from loose files only — it copied `ShooterGame/Binaries/Win64` file-by-file while skipping every subfolder, and junctioned `ShooterGame/Content` but nothing else under `ShooterGame`. ARK resolves the EOS SDK (`Win64/RedpointEOS/EOSSDK-Win64-Shipping.dll`) and its bundled UE plugins (`ShooterGame/Plugins/DiscordPartnerSDK`, `AWSSDK`, `sentry`) relative to the instance it launches from, so isolated instances aborted at startup with one of those dialogs. AASM now junctions the game's own subfolders at both levels into each instance, leaving instance-owned folders (`ArkApi`, `Binaries`, `Saved`, `.sentry-native`, …) untouched. Existing broken instances repair themselves on the next start.
- **Isolated Instances Ignored Their Own Settings (Wrong Session Name, Default Rates, Nested Save Folder)**: A server with isolated binaries runs out of its own folder, and ARK resolves config, saves and the exclusive-join list against that tree — but AASM still wrote them to the shared install. Servers therefore started with ARK's generated defaults (a random `ARK #12345` session name instead of the configured one) and ignored every rate, multiplier and rule from the instance. `?AltSaveDirectoryName=` was likewise still relative to the shared install, so worlds were created one level too deep at `<instance>/ShooterGame/Saved/Servers/<id>/SavedArks`. All runtime paths now resolve through the instance's actual launch root, and the runtime save path is junctioned onto the instance's canonical `SavedArks` folder so backups and restore are unaffected.
- **No Live Log Output for Isolated Instances ("Could not detect log file after 30 attempts")**: Log detection and tailing only ever scanned the shared install's `ShooterGame/Saved/Logs`, but ARK writes `Saved/Logs` relative to the tree that owns the executable it launched — so an instance with isolated binaries logs into its own folder. Log discovery, tailing, and cleanup now scan the instance's log directory as well as the shared one, keeping both isolated and non-isolated instances working.

## [1.0.17] - 2026-08-10

### Bug Fixes

- **Linux: Third Concurrent Server Crash (Shared Proton Prefix)**: All ARK instances shared a single Proton/Wine prefix (`proton-prefix` / `.wine-ark`), which caused wineserver lock contention and reliably crashed one server when a third started. Each instance now gets an isolated prefix at `proton-prefix/<instanceId>` via `STEAM_COMPAT_DATA_PATH` / `WINEPREFIX`.
- **Scheduled Announcements Never Firing**: The Broadcasts tab saved `broadcastConfig`, but the scheduler looked for a different shape (`broadcasts` / `intervalMinutes`) and was never started on save or app launch. Announcements now sync from `broadcastConfig` on save, restore on startup, and use the UI `interval` field.
- **AsaApi Appeared Installed but Never Loaded**: Servers always launched `ArkAscendedServer.exe` from the wrong working directory. When `AsaApiLoader.exe` is present in the instance `Win64` folder, AASM now launches that loader with cwd set to instance Win64 so plugins and `ArkApi.log` actually load.
- **Ubuntu 24.04 AppImage SUID Sandbox FATAL**: Chromium aborted because AppImages cannot set `chrome-sandbox` to root-owned mode `4755` under `/tmp/.mount_*`. Linux/AppImage builds now bake `--no-sandbox` / `--disable-setuid-sandbox`, and Linux sets `ELECTRON_DISABLE_SANDBOX=1` before Electron loads.

### New Features & Improvements

- **Genesis: Part 1 Map**: Added `Genesis_WP` to the server map dropdown (official ASA map id from the ARK community wiki / server manifest).

## [1.0.16] - 2026-07-14

### Bug Fixes

- **Backup Import Crashing with "Cannot find package 'uuid'"**: Importing a backup as a new server threw `Cannot find package 'uuid'` in the packaged app. The import path used a dynamic `import('uuid')`, and the ESM-only `uuid` package fails to resolve from inside `app.asar`. New instance IDs are now generated with Node's built-in `crypto.randomUUID()` (with a manual v4 fallback), removing the dependency entirely.
- **Restoring a Backup Could Remove Servers from the List**: A server only appears in the list if its directory contains a readable `config.json`. Restore cleared the instance directory (including `config.json`) before copying the backup back, so a mid-restore failure — likely on Windows, where a running server holds file locks — left the instance with no `config.json` and it silently disappeared. Restore now preserves the existing `config.json` and rewrites it if the restore does not leave one, guards against an empty/invalid server path, and prioritises config restoration over temp cleanup so the server can never drop out of the list.
- **Download Button Not Opening the Backup Location (Desktop)**: On the desktop app, clicking the Download button on a backup showed a "Backup file location opened" toast but did not actually open anything. It now reveals the backup file in the OS file explorer via `shell.showItemInFolder`. In headless/web mode (where there is no host file explorer to open) the behaviour is unchanged.
- **Restore Confirmation Shown Twice**: Clicking Restore prompted the confirmation dialog twice — the prompt existed in both the page component and the shared backup UI service. The duplicate prompt has been removed so the user confirms once.

### New Features & Improvements

- **Backups Moved to the App Data Directory**: Backups are now stored under `<installDir>/backups/<instanceId>` instead of inside each server instance folder. Because backups now live outside the directory that a restore clears and rewrites, a restore can no longer touch, lock, or delete the backups it is reading from. Existing backups are migrated to the new location automatically on first launch.
- **Restore Blocked While a Server Is Running**: Restoring a backup over a server that is not fully stopped is now blocked in both the UI and the backend, with a clear "The server must be stopped before restoring a backup." message. This prevents the file-lock failures on Windows that could corrupt an instance mid-restore.

## [1.0.15] - 2026-07-05

### Bug Fixes

- **PvE Mode Silently Staying PvP**: Enabling either PvE toggle passed a bare `?ServerPVE` flag on the launch command line (no `=True`), which ARK's URL parser reads as an empty value, i.e. false. Because this command-line flag is intentionally used to override the `ServerPVE=True` written to `Game.ini`, it was overriding the correct value with false — so enabling PvE mode had no effect and the server stayed PvP. The flag is now written as `?ServerPVE=True`.
- **Admin Password / `enablecheats` Failing (Password Was URL-Encoded)**: The v1.0.13 fix that re-added `encodeURIComponent` to server and admin passwords was incorrect — ARK's command-line parser does not URL-decode parameter values, so a password stored as `mypass!` would arrive at ARK as `mypass%21`. The user's in-game `enablecheats mypass!` then failed because ARK was checking against the encoded form. Encoding has been removed; the raw password is passed directly, which aligns with the RCON client that already authenticates using the raw value from `config.json`.
- **Critical Params Dropped When Session Name Contains a Space**: ARK's UE command-line parser splits on spaces before interpreting `?`-delimited parameters. `SessionName` was the second entry in the query string, so a session name like "My Server" caused everything after the space — Port, QueryPort, ServerAdminPassword, RCONEnabled, RCONPort, MaxPlayers — to be silently ignored (ARK could not bind the correct ports or set the admin password). `SessionName` is now appended **last** in the query string; a space in the name may truncate the displayed server name in ARK's browser, but all critical network and security parameters are guaranteed to be parsed first.
- **`?` Character Allowed in Passwords**: The password validation did not reject `?`, which is ARK's travel-URL parameter separator. A password containing `?` would split the launch query string mid-value, corrupting all subsequent parameters. `?` is now rejected alongside `<`, `>`, `"`, and `'`.

## [1.0.13] - 2026-04-15

### Bug Fixes

- **Server Passwords with Special Characters Breaking RCON / Launch**: Server passwords and admin passwords are now URL-encoded when passed on the ARK command line, so characters such as `@`, `#`, `&`, and `+` are handled correctly by the UE command-line parser. The RCON client still authenticates with the raw value from `config.json`, so RCON connections are unaffected.
- **Server Stuck in "Starting" State After Rapid Crash**: If an ARK server process exited within 60 seconds of starting, the UI would remain showing "starting" indefinitely. Servers that exit that quickly are now transitioned to a `crashed` state. A notification and the last 50 lines of `stderr.log` are sent to the UI to aid diagnosis.
- **App Hang on Shutdown When Servers Are Running**: The app previously waited a fixed 1.5 seconds before calling `app.exit()` when closing, which was insufficient for running servers to stop and could leave orphaned processes. The shutdown sequence now polls `getActiveProcessCount()` every second for up to 15 seconds, exiting as soon as all server processes have stopped (or forcing exit after the timeout). Each cleanup step is also wrapped in a try/catch so a failure in one step does not prevent the others from running.
- **Custom INI Lines Overwritten on Save**: Any lines in `GameUserSettings.ini` or `Game.ini` that the user had added manually (or that are not mapped by the settings UI) were silently dropped every time the configuration was saved. The config service now reads the existing INI files before writing, identifies lines that are not part of its managed key set, and re-appends them to the appropriate sections.
- **Duplicate `bPassiveDefensesDamageRiderlessDinos` INI Key**: The settings mapping contained two entries for `bPassiveDefensesDamageRiderlessDinos` — one via the legacy `bPassiveDefensesDamageRiderlessDinos` key and one via the correct `passiveDefensesDamageRiderlessDinos` key — causing the INI line to be written twice. The duplicate legacy entry has been removed.

### New Features & Improvements

- **Configurable Server Start Delay**: The stagger delay between starting multiple servers (auto-start on launch, auto-update restarts, and Start All) was previously hardcoded to 30 seconds. It is now configurable in Settings → General under "Delay Between Server Starts" (10–300 seconds, default 60 s). Useful for tuning mod-download races on large shared clusters.
- **Auto-Update Cooldown**: After a successful SteamCMD update run, a 1-hour cooldown is applied before auto-update will trigger again. This prevents rapid re-triggering when Steam's build-ID API has not yet propagated the new version across all regions.
- **SteamCMD Update Properly Awaited**: `installArkServer` was previously called in a fire-and-forget fashion, meaning the update service would read the manifest and attempt to restart servers before SteamCMD had finished writing files. It is now wrapped in a `Promise` and properly awaited.
- **Silent SteamCMD Failure Detection**: After an update completes, if the installed build ID has not changed, a warning is logged and broadcast to the UI ("Update completed but version unchanged — SteamCMD may have failed"). The service aligns its cached ID with the latest Steam-reported ID so the next poll does not falsely trigger another update cycle.
- **ARK Version Re-Read Before Each Poll**: The installed build ID is now refreshed from disk at the start of every update poll cycle, ensuring that manual updates or previously-completed SteamCMD runs are reflected without restarting the app.
- **`-NOSTEAM` Now Default on Linux**: The `-NOSTEAM` flag (disables Steam API subsystem) has been promoted from an opt-in escape hatch (`disableSteamSubsystem` config) to a default Wine/Proton compatibility flag alongside `-NoHangDetection` and `-norhithread`. The server remains discoverable via `QueryPort` and the Steam server browser.
- **RCON Debug Logging**: Additional log lines are now emitted when establishing an RCON connection (port, password source, password length, and an explicit warning when no password is configured), making authentication failures easier to diagnose from the Electron log.
- **Docker Dev Container Support**: A `dev` Docker Compose service and `.devcontainer/devcontainer.json` have been added, allowing the full Linux Electron environment to be opened directly as a VS Code Dev Container for debugging Linux-specific behaviour without a dedicated Linux machine.
- **Expanded Test Coverage**: Comprehensive Jest test suites have been added for `ark-api-handler`, `curseforge-handler`, `whitelist-handler`, `config-import-export-handler`, `discord.service`, `whitelist.service`, `backup-operations.service`, `config-import-export.service`, `auto-update.service`, `scheduler.service`, `message-routing.service`, `linux-package-updater.service`, `ark-api-plugin.service`, `server-process.service`, `ark-server.utils`, `ark.utils`, and several Angular components (`update-banner`, `player-list`, `ark-api-tab`, `broadcasts-tab`, `discord-tab`, `whitelist-tab`, `server`, `login`, guards), bringing overall code coverage significantly higher.

## [1.0.12] - 2026-04-05

### Bug Fixes

- **Session Name Spaces Breaking Port/RCON/MaxPlayers/PvE Settings (#10, #9)**: Travel URL parameter values were being URL-encoded (`encodeURIComponent`), causing spaces in session names to appear as `%20` in the ARK UI. Worse, ARK's UE command-line parser splits on spaces before interpreting `?`-delimited parameters, so all values after the first space in a session name (Port, QueryPort, MaxPlayers, RCON settings, PvE flags) were silently dropped. The `encodeTravelUrlValue` function has been removed entirely; all parameter values are now passed as raw strings.
- **RCON Authentication Failure**: URL encoding was also transforming special characters in `ServerAdminPassword` (e.g., `@` → `%40`), but `rcon.utils.ts` authenticates with the raw config value, causing an auth mismatch and connection refusal. Passwords are now always passed unencoded.
- **MaxPlayers Not Applied (#9)**: `MaxPlayers` was not included in the server launch command line, so ARK used its INI or hardcoded default instead of the value configured in the UI. MaxPlayers is now passed as `?MaxPlayers=N` in the travel URL.
- **PvE Mode Not Applied at Runtime (#9)**: The `ServerPVE` flag was only written to `Game.ini` but not passed on the command line. ARK's command-line arguments override INI values at startup, so PvE mode was never activated. Both `serverPVE` and `bPvE` config flags are now passed as `?ServerPVE` in the travel URL.
- **Cluster Path Not Saving (#3)**: New server instances were created without default values for `clusterDirOverride` and `clusterId`, causing them to be `undefined` and silently dropped on first save. Both fields are now initialised to empty strings. Additionally, `ClusterTabComponent` had stub implementations for `hasFieldError()`, `getFieldError()`, `hasFieldWarning()`, and `getFieldWarning()` that always returned empty/false — and neither `fieldErrors` nor `fieldWarnings` were being passed from the parent. All are now wired correctly.
- **QueryPort Validation Blocking Servers Without Query Port (#3)**: Port validation required a non-zero QueryPort, triggering a validation error for users who set QueryPort to 0 or left it unset. QueryPort is now treated as optional; validation is skipped when the value is 0, null, or undefined.

### New Features & Improvements

- **Headless Linux: Auto-Launch via xvfb-run (#7)**: When running with `--headless` on Linux with no `DISPLAY` environment variable set, the app now automatically re-executes itself under `xvfb-run -a` (virtual framebuffer), so users do not need a separate wrapper script. If `xvfb-run` is not installed, a clear error message with distro-specific install instructions is printed before exiting.
- **Auto-Update Hang Timeout (#8)**: A 5-minute overall timeout has been added to the cluster auto-update shutdown phase. If all `stopServerInstance` calls do not complete within 5 minutes, any remaining running instances are force-killed via `SIGKILL` and their state is set to `stopped` before the SteamCMD update proceeds.
- **Improved Server Shutdown — Hard Timeout + Platform Fallback (#8)**: The server stop sequence now uses `Promise.race` with a hard 2-minute timeout. After a graceful SIGTERM + 5-second grace period, SIGKILL is attempted. On Windows, if `process.kill()` fails to terminate the process, `taskkill /F /PID` is used as a final fallback. On Linux, `kill -9 <pid>` is the fallback.
- **Linux stderr Redirected to File (#6)**: On Linux, the ARK server process's stderr stream is now redirected to a per-instance `stderr.log` file (next to `ShooterGame.log`) instead of being discarded. This captures crash diagnostics without the pipe-buffer blocking risk that could freeze a running server.
- **Staggered Server Starts on Automation (#6)**: When the automation service starts multiple servers on app launch, each start is now followed by a 30-second delay before the next server is started. This prevents Steam/Proton initialisation races on Linux and reduces peak CPU load on all platforms.
- **Steam Subsystem Escape Hatch (#6)**: A new `disableSteamSubsystem` setting re-enables the `-NOSTEAM` flag for users experiencing Steam initialisation hangs on Linux. When enabled, ARK bypasses the Steam subsystem entirely, which resolves the hang at the cost of Steam-based server discovery.
- **PvE Structure Decay Settings Added (#3)**: Two new PvE structure decay settings are now available in the Structures advanced tab: **PvE Structure Decay Period Multiplier** (`PvEStructureDecayPeriodMultiplier`) and **PvE Structure Decay Delay** (`PvEStructureDecayDelay`).

## [1.0.11] - 2026-03-13

### Bug Fixes

- **RCON Settings Concatenated onto ServerAdminPassword in INI**: `RCONEnabled` and `RCONPort` were not included in the INI settings mapping, so they were never written as separate lines in `GameUserSettings.ini`. They only appeared as `?`-delimited command-line parameters (`?ServerAdminPassword=X?RCONEnabled=True?RCONPort=Y`), and when ARK processed these it would concatenate them onto the `ServerAdminPassword` line in the INI file, breaking the password. `RCONPort` and `RCONEnabled=True` are now written as their own lines in the INI by the config service.
- **Port Validation Order Swapped (Query vs RCON)**: The pre-start port-in-use checks tested the query port before the RCON port, but the RCON port is more critical for server management. The validation order is now RCON first, then query port, with clearer error messages noting query port is for Steam discovery.
- **SteamCMD Failing on First Run (Self-Update Not Completed)**: SteamCMD requires a self-update on its very first run before it can process commands. The installer now runs SteamCMD once with `+quit` after extraction to complete the self-update, with automatic retry if the initial run exits non-zero.
- **ARK Server Install Failing on Transient SteamCMD Errors**: SteamCMD can exit non-zero during self-update or due to transient network issues. The ARK server install now retries up to 2 additional attempts automatically before reporting failure.
- **Second Server Instance Failing to Initialize Steam**: Each server instance needs a `steam_appid.txt` in its working directory for Steam subsystem initialization. The file is now written to the instance working directory before spawning, and `SteamAppId` is set in the process environment.

### Improvements

- **Install/Update Button Disabled While Servers Running**: The Install/Update ARK Server button on the Settings page is now disabled when any server instance is running or starting, preventing SteamCMD conflicts.
- **PeerPort Auto-Calculated**: `PeerPort` (Steam Online Subsystem authentication port) is now automatically calculated as `gamePort + 1` and passed to the server, matching the Unreal Engine default.
- **MultiHome Binding**: `MultiHome=0.0.0.0` is now always included in launch parameters to ensure each instance properly binds its own sockets.
- **Removed -NOSTEAM Flag on Linux**: The `-NOSTEAM` Wine/Proton compatibility flag has been removed as it prevented Steam subsystem initialization needed for server discovery.
- **Query Port Documentation Clarified**: Query port descriptions throughout the UI, firewall instructions, and system requirements have been updated to clarify it is used for Steam server discovery.

## [1.0.10] - 2026-03-11

### Bug Fixes

- **PvE Mode Not Working**: The "PvE Mode" toggle only wrote `bPvE=True` to `GameUserSettings.ini`, which is not sufficient to enable PvE in ASA. The actual PvE switch (`ServerPVE=True` in `Game.ini`) was mapped in the backend but never exposed in the UI. A new **Server PvE (Game.ini)** toggle is now available in Misc → Game Mode. Both toggles should be enabled together for a fully PvE server.
- **Update Download Failure — Filename Mismatch**: The built installer was named `Cerious AASM Setup ${version}.exe` (spaces) while `latest.yml` referenced `Cerious-AASM-Setup-${version}.exe` (hyphens). electron-updater requested the hyphenated filename, received a 404 from GitHub Releases, and the download silently failed — the update banner would disappear with no feedback. An explicit `artifactName` is now set in the electron-builder config (`Cerious-AASM-Setup-${version}.${ext}`) so the built file matches the URL in `latest.yml` exactly.
- **Update Banner Download Error Not Shown**: When the update download failed, the banner would silently close instead of showing an error. The banner now shows an error state with the failure message and a Retry button. Additionally, the banner immediately transitions to the downloading state when the button is clicked (rather than waiting for the first `download-progress` event).

## [1.0.9] - 2026-03-11

### Bug Fixes

- **RCON Crash — Password Stored as Number**: The `rcon` library's `send()` method calls `Buffer.byteLength()` which requires a string. When `serverAdminPassword` was stored as a plain number in `config.json` (e.g. `123456`), passing it directly caused an uncaught `ERR_INVALID_ARG_TYPE` exception that crashed the main process. The password is now coerced with `String()` before being passed to the RCON constructor. The RCON port is similarly coerced with `parseInt()` for consistency.
- **Servers Stuck in "Stopping" State After Auto ARK Update**: When `performClusterUpdate` restarted servers after a SteamCMD update, it passed empty no-op callbacks (`() => {}`) for log and state events. As a result, state transitions (`starting` → `running`) were never broadcast to the UI, leaving every restarted server permanently shown as "stopping". The cluster update sequence now retrieves proper `onLog`/`onState` callbacks via `serverInstanceService.getStandardEventCallbacks()` for each instance, ensuring server state and player polling are correctly broadcast to all connected windows after an auto-update restart.

### New Features

- **Cryopod Settings Added**: Three new `[ServerSettings]` options are now available in the Misc → Engrams & Crafting tab: **Disable Cryopod Fridge Requirement** (`DisableCryopodFridgeRequirement`), **Disable Cryopod Enemy Check** (`DisableCryopodEnemyCheck`), and **Allow Cryofridge On Saddle** (`AllowCryoFridgeOnSaddle`).

## [1.0.8] - 2026-03-08

### Bug Fixes

- **Backup Failing with "Array buffer allocation failed"**: The backup zip builder used `stat()` which follows Windows junction points. Instance directories contain junctions to `ShooterGame/Content` (~70 GB) and `Engine` (~3 GB) for game file isolation. The backup attempted to read all those bytes into memory, exhausting Node's V8 heap. Switched to `lstat()` and skip any `isSymbolicLink()` entry so junctions are never traversed.
- **Backup Including ~200 MB of Redundant Binaries**: Even after junction-skipping, the actual `ShooterGame/Binaries/Win64` exe/dll files (~200 MB) were copied into every backup unnecessarily — they are always re-copied from the shared install on server start and are never unique per instance. Files directly inside the `Win64` root are now skipped; subdirectories (e.g. `ArkApi/` plugins) are still archived so user-installed plugins are preserved.
- **App Update Banner Never Showing**: The `update-available` and `update-downloaded` events from `electron-updater` fired during the first few seconds after app ready, before Angular had finished booting and subscribing to `app-update-status`. The events were broadcast and discarded silently. `AutoUpdateService` now caches `lastStatus`; a new `get-app-update-status` IPC handler lets the renderer request a replay on init; `UpdateBannerComponent` sends this request immediately after subscribing so it always receives the current state regardless of timing.

### Improvements

- **App Updates Are Now User-Initiated**: `autoDownload` and `autoInstallOnAppQuit` are now `false`. The app checks for updates but never downloads without user consent. The update banner now shows a "Download Update" button when a new version is available; a progress bar appears during download; "Restart to Update" appears only after the download completes.
- **Periodic Update Checks**: The app now re-checks for updates every 4 hours while running, in addition to the check on startup. Previously the app only checked once at launch.

## [1.0.7] - 2026-03-06

### Bug Fixes

- **RCON Never Connecting — Missing ServerAdminPassword**: ARK only opens the RCON listener when `ServerAdminPassword` is present in the launch arguments. The parameter was conditionally omitted when the user had not explicitly set an admin password, meaning the RCON port was never bound and every connection attempt received `ECONNREFUSED`. The auto-generated `rconPassword` is now used as a fallback so ARK always receives a password and the RCON port is reliably opened.
- **RCON Triggered Too Early by Premature Startup Indicators**: Startup indicators such as `Full Startup:`, `Listening on port`, `StartPlay RPC completed`, and `Initializing Game Engine Completed` were firing 30–60 seconds before ARK actually binds the RCON port. The entire 90-second retry window was consumed on a port that had not yet opened. RCON connection is now only triggered by the definitive `"Server has completed startup and is now advertising for join"` log line.
- **RCON Concurrent Retry Loop Stacking**: Multiple independent RCON retry chains were spawning simultaneously — the initial startup connect, the player-poll passive reconnect every 30 s, and potentially service-level calls all launched separate 30-attempt loops. Their log entries appeared milliseconds apart and all failed. A `rconConnecting` guard set now ensures only one active retry chain exists per instance at any time. Exported `isRconConnecting()` for monitoring-service checks.
- **Update Checker Always Reporting Update with Custom Data Directory**: `ark-server-install.utils.ts` had its own local `getArkServerDir()` that always returned the default install path, ignoring any custom Server Data Directory. `getCurrentInstalledVersion()` and `isArkServerInstalled()` both called through this function, so the manifest was never found in the custom directory and every poll reported an update. The local function now delegates to `ArkPathUtils.getArkServerDir()` which correctly respects the configured custom path.
- **Log Watcher Polling Wrong Directory with Custom Data Directory**: `getLogsDir()` in `ark-server-logging.utils.ts` called `getArkServerDir()` from `ark-server-install.utils.ts`, which (before the fix above) always returned the default path. Log tailing and startup detection were watching the wrong directory, causing servers using a custom location to appear permanently stuck in "Starting". Fixed as a side-effect of the `ark-server-install.utils.ts` delegation fix.
- **Slow Server Start on First Run with Custom Data Directory**: Win64 binaries (~200 MB) were unconditionally copied on every server start. A size + mtime check now skips copying files that are already current, mirroring `rsync --update` behaviour. Only the initial run or after a game update performs the full copy.
- **Mods Preventing Server Start (CurseForge Unreachable)**: `-automanagedmods` instructed ARK to download mods from CurseForge at startup. When CurseForge was unreachable (`LogCFCore: serverUnreachable`), ARK exited without starting. The flag has been removed; mods configured in the UI are passed via `-mods=` IDs only.
- **Mod IDs Validated as Numeric**: Non-numeric strings (e.g. mod names or URLs) could be added to the mod list. Both the Mods tab and server page now validate that a mod ID matches `/^\d+$/` before adding, with a clear error notification directing users to CurseForge for the numeric ID.
- **High RAM Usage on Linux (13+ GB RSS)**: `getInstanceLogs()` used `fs.readFileSync` to load the entire ARK log file into memory on every call. ARK logs grow to multiple gigabytes over time, causing the Electron process to balloon to 13–14 GB RSS on Linux. The function now reads only the last 64 KB of the file using byte-range reads, capping memory impact regardless of log file size. Per-instance log isolation is unchanged.
- **RCON Passive Reconnect Guard**: The player-polling passive reconnect now also checks `isRconConnecting()` before launching a new attempt, preventing redundant chains from being queued when the previous chain is still running.
- **CurseForge API Key Injection Failing on Linux (403 Errors)**: The `sed` command in the GitHub Actions Linux build step used `/` as the delimiter (`s/PLACEHOLDER/KEY/g`). CurseForge API keys contain `/` characters, which silently broke the substitution and left the placeholder in the bundle, producing 403 responses for all mod API calls. The delimiter is now `|` (`s|PLACEHOLDER|KEY|g`).

### New Features

- **Clear Custom Server Data Directory**: A red × button next to the Server Data Directory field in Settings resets the path back to the default install location. The button is disabled when no custom path is set.

## [1.0.6] - 2026-03-04

### Bug Fixes

- **Admin Password / RCON Password Mixup**: Fixed a critical bug where the server admin password was being written as `RCONPassword=` (not a real ARK parameter, ignored entirely) and the auto-generated internal RCON password was overwriting `ServerAdminPassword=` in the launch arguments. This caused in-game admin commands to fail with the user's configured password, while RCON appeared to work. ARK now receives `ServerAdminPassword` correctly from the user-configured value, used for both in-game admin access and RCON authentication.

## [1.0.5] - 2026-03-03

### Improvements

- **CurseForge Mod Browser — No API Key Required**: The CurseForge API key is now embedded at build time via a CI secret, so the mod browser works out of the box for all installs with no user configuration. The API key field has been removed from the Settings page.

## [1.0.4] - 2026-03-02

### New Features

- **CurseForge Mod Browser**: Browse and search ARK: Survival Ascended mods directly within the app from the Mods tab. Features a card grid layout with mod thumbnails, category tags, download counts, author names, and per-card "Add to server" and "View on CurseForge" buttons. Sort options include Popular, Most Downloaded, Recently Updated, A–Z Name, and Featured. An installed badge highlights mods already on the server. Because ARK:SA is a restricted game on the CurseForge API (third-party keys receive a 403), a clear inline error banner explains the restriction and provides a one-click link to browse the full mod catalogue on CurseForge.com.
- **Professional Application Logging**: Integrated `electron-log` for structured, timestamped, level-aware logging in the Electron main process. All existing `console.*` output is automatically captured and written to `%APPDATA%\Cerious-AASM\logs\cerious-aasm.log` on Windows (`~/.config/Cerious-AASM/logs/cerious-aasm.log` on Linux) with 10 MB auto-rotation. Log level is `debug` in development and `info` in production. A startup banner logs the active log file path.

### Improvements

- **External URL Handling**: All "View on CurseForge" and "Browse on CurseForge.com" links now open in the OS default browser in both Electron and headless web mode. In Electron, `shell.openExternal()` is used; in web mode, `window.open()` is used.
- **CurseForge Browser UI Consistency**: Buttons in the CurseForge browse modal now use the app's standard `btn-ghost` style. The sort dropdown matches the custom dropdown design used by the Map selector on the General tab (styled panel, `arrow_drop_down` icon, highlighted active option) rather than a native `<select>` element.

## [1.0.3] - 2026-03-02

### Bug Fixes

- **Linux: ARK Server Freeze at Startup (Wine/Proton)**: Fixed critical issue where ARK Server v83.21+ would freeze during Sentry SDK initialization when running under Wine/Proton on Linux. Added Wine-specific DLL overrides for networking/crypto libraries (`winhttp`, `bcrypt`, `crypt32`) and Unreal Engine compatibility flags (`-NoHangDetection`, `-NOSTEAM`, `-norhithread`) to prevent hang detection and Steam API conflicts. This issue affected all versions of Cerious AASM after ARK Server updated to v83.21.

## [1.0.2] - 2026-03-01

### Bug Fixes

- **Linux: ALSA Symbol Error on Headless Servers**: Fixed `cerious-aasm: undefined symbol: snd_device_name_get_hint` crash when launching on headless systems that have no audio stack. Electron no longer attempts to initialize ALSA in `--headless` mode (`--disable-audio-output` switch added in `main.ts` and both headless launcher scripts).
- **Linux: RCON Connection Flood During Startup**: RCON connections were attempted every 2 seconds starting from t=0, producing hundreds of `ECONNREFUSED` log entries before ARK even finished loading. RCON is now event-driven — a single connection attempt fires the instant log tailing detects the server's startup-complete log line. No polling, no arbitrary delay. A 15-minute safety-net fires one attempt if the log file is never parsed (e.g. Proton swallows stdout).
- **Linux: 32-bit Library Install Failure**: Installing ARK server dependencies failed with `Unable to locate package libc6:i386` because `dpkg --add-architecture i386` had not been run. `system-deps.utils.ts` now detects when an `:i386` package is needed and enables the i386 architecture before running `apt-get update`.
- **Install / Update ARK Server — Silent Failure**: The "Install/Update ARK Server" button silently froze or crashed the UI on Linux. Four issues fixed: (1) catch block in `install-handler.ts` was missing `message`/`step`/`phase` fields causing a null-crash in the frontend; (2) `pty.spawn()` in `installer.utils.ts` was not wrapped in try/catch; (3) `steamcmd.sh` was not `chmod 755` after extraction; (4) `settings.component.ts` called `progress.message.includes()` without a null guard. The install modal now shows a red error state with an error toast when installation fails.

### Improvements

- **Linux Headless Launcher Scripts**: Both `cerious-aasm-headless.sh` and `cerious-aasm-headless-appimage.sh` now pass `--disable-audio-output` to prevent ALSA crashes regardless of how the binary is invoked.

## [1.0.1] - 2026-02-28

### New Features

- **Expert Mode INI Editor**: New toggle in the server settings header switches to a raw INI file editor for `GameUserSettings.ini` and `Game.ini`. Changes saved in Expert Mode are synced back to the normal UI fields automatically.
- **ArkApi Plugin Management**: New ArkApi tab in server settings supports installing plugins directly from a URL or a local ZIP file, listing installed plugins with version info, and removing them.
- **Start All / Stop All Confirmation**: Clicking Start All or Stop All in the sidebar now shows a confirmation dialog before executing.
- **"Preparing to start" State**: Servers queued in a staggered Start All now immediately show a "Preparing to start" status (with matching sidebar icon) instead of showing "Stopped" while waiting in the queue.

### Bug Fixes

- **Start All / Stop All — Status Icons**: Server status icons in the sidebar and the server detail page now update correctly when multiple servers start or stop around the same time. State was previously being set in the wrong order causing icons to cross-contaminate between instances.
- **Start All / Stop All — UI Lag**: The frontend no longer blocks waiting for all staggered starts to complete before receiving a response. Status updates are broadcast immediately per-instance.
- **Start All — Start Order**: Servers now start in the order they are listed in the sidebar (respecting user-defined drag-and-drop sort order) rather than arbitrary filesystem order.
- **Start All — Already Running**: Servers that are already running, starting, or queued are correctly skipped when Start All is pressed a second time.
- **Server Detail Page — Stale State on Navigation**: Navigating to a server that is queued but not yet started no longer shows "Stopped". The backend state is set to `queued` immediately so `get-server-instance-state` returns the correct status.
- **Linux RCON — IPv6 Connection Failure**: RCON was connecting to `localhost` which resolves to `::1` (IPv6) on most Linux systems. ARK running under Proton only binds to IPv4, causing silent connection failures. Fixed by using `127.0.0.1` explicitly.
- **Linux RCON — Fallback Never Connected**: The RCON running-state fallback was calling `executeRconCommand` which requires an existing connection. If log tailing missed the startup line (common on Linux/Proton), RCON was never connected and the fallback did nothing for 5 minutes. Now proactively calls `connectRcon` when not yet connected.
- **Linux App Icon Not Showing**: The icon path used `__dirname` which resolves incorrectly inside a packaged ASAR. Fixed to use `app.getAppPath()`. Logo assets (`logo.png`, `logo-square-256.png`, `logo.ico`) were also missing from the electron-builder `files` array and are now included. Linux now uses `logo-square-256.png` as required by GTK/DE launchers.
- **Browse CurseForge Button**: Removed the Browse CurseForge button from the Mods tab (functionality preserved in code for future use).

### Improvements

- **Start All / Stop All Wording**: Removed "Cluster" language from confirmation dialogs and notification titles.

## [1.0.0] - 2026-02-26

### New Features

- **Auto-Updater**: The application now automatically checks for updates on startup via GitHub Releases and notifies the user when a new version is available.
  - **Windows (NSIS .exe)**: Full auto-update — downloads silently in the background and prompts the user to restart.
  - **Linux (AppImage)**: Full auto-update via electron-updater.
  - **Linux (.deb/.rpm)**: Custom update path — downloads the correct package from GitHub Releases and installs via `pkexec` (native OS password prompt).
  - **Update Banner**: A slim, VS Code-style notification bar appears at the top of the application showing download progress and a "Restart to Update" button when ready.
  - Headless mode is excluded (no GUI to prompt).
  - Includes a `--test-update` dev flag to simulate the update lifecycle for visual testing.

## [1.0.0-beta.8] - 2026-02-24

### Bug Fixes

- **Server Status Detection**: Fixed server status showing "starting" when the server was actually running. Improved log tailing with position-based byte reading and polling fallback, added 7 startup detection strings, and added RCON-based running state fallback.
- **Settings: Rates Tab**: Fixed broken field mapping for Lay Egg Interval Multiplier and Mating Speed Multiplier caused by incorrect casing (`LayEggIntervalMultiplier` → `layEggIntervalMultiplier`, `MatingSpeedMultiplier` → `matingSpeedMultiplier`).
- **Settings: Orphaned Fields**: Fixed 9 rate fields that were defined in metadata but not assigned to any category, making them invisible in the UI.
- **Settings: Duplicate Model Property**: Removed duplicate `structurePreventResourceRadiusMultiplier` in the server instance model that caused build errors.
- **ARK Server Update Check**: Fixed update detection not working. The handler was creating its own `ArkUpdateService` instance instead of sharing the one from main.ts, causing the comparison logic to always suppress the first detection and never report updates. Both manual and background checks now correctly compare installed vs. latest build IDs from Steam.

### New Features

- **Launch Arguments**: Added a launch arguments field to the General tab for passing custom command-line arguments (e.g., `-MapModID=`, `-TotalConversionMod=`) to the server on startup.
- **Missing Config Settings**: Added ~40+ missing ARK server configuration settings across all tabs including breeding multipliers, world settings, loot quality, structure options, and administration settings.
- **Drag & Drop Server Reorder**: Servers in the sidebar can now be reordered via drag and drop using Angular CDK. Sort order persists across sessions.
- **Copy Config Between Servers**: New "Copy From" button in the server settings header opens a modal to copy configuration categories from one server to another. Supports selective category copying with grouped toggles.

### Improvements

- **Settings Tab Reorganization**: Completely reorganized settings tabs for better discoverability:
  - **Rates Tab**: Added "Loot Quality" section. Moved passive taming and oviraptor multipliers from Miscellaneous to Rates.
  - **Structures Tab**: Organized into 3 sub-sections — Damage & Decay, Platform Saddles, and Building Rules. Moved platform saddle multi-floors from Miscellaneous.
  - **Miscellaneous Tab**: Organized 38+ settings into 7 sub-sections — Game Mode, PvP & Combat, HUD & Visual, Chat, Creatures & Taming, Engrams & Crafting, and Administration.
- **Settings Field Ordering**: Boolean toggles are now grouped at the bottom of each settings section, with number/text inputs appearing first for a cleaner visual layout.
- **Copy Config Modal**: Redesigned with grouped categories (Game Settings, Server Configuration, Features & Integrations), toggle switches instead of checkboxes, custom dropdown matching the app's design system, and wider layout with multi-column grid.
- **Modal Component**: Added `maxWidth` input property to the reusable modal component for per-instance width control.

## [1.0.0-beta.7] - 2026-02-15

### Features

- Config import/export functionality
- Multiple bug fixes and settings audit

## [1.0.0-beta.6.5] - 2026-02-10

### Fixes

- Temporarily hide Players tab and add handler debugging
- Dynamic version display in About page
- Players tab not detecting when server is running
- Stat multipliers not saving or updating properly

## [1.0.0-beta.6.4] - 2026-02-08

### Fixes

- Fix missing axios dependency for Discord service

## [1.0.0-beta.6.3] - 2026-02-07

### Fixes

- Fix GitHub Actions build - prevent redundant native dependency rebuilds

## [1.0.0-beta.6] - 2026-02-05

### Features

- Standardize UI Design
- Automatic Saving
- Add Lost Colony Map
