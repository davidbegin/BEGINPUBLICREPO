import journal from './migrations/meta/_journal.json';
import m0000 from './migrations/0000_group_tables.sql';
import m0001 from './migrations/0001_group_potential_member.sql';

const migrations = {
  journal,
  migrations: {
    m0000,
    m0001,
  },
};

export default migrations;
