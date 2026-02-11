import journal from './migrations/meta/_journal.json';
import m0000 from './migrations/0000_wealthy_felicia_hardy.sql';
import m0001 from './migrations/0001_thin_epoch.sql';
import m0002 from './migrations/0002_vengeful_mordo.sql';
import m0003 from './migrations/0003_feed_table.sql';
import m0004 from './migrations/0004_pending_group_invitation.sql';

const migrations = {
  journal,
  migrations: {
    m0000,
    m0001,
    m0002,
    m0003,
    m0004,
  },
};

export default migrations;
