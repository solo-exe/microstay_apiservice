import 'tsconfig-paths/register';
import 'dotenv/config';

import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { getTypeOrmConfig } from 'src/db/config';

const configService = new ConfigService();
const dbConfig = getTypeOrmConfig(configService);

const datasource = new DataSource(dbConfig as DataSourceOptions);
export default datasource;
