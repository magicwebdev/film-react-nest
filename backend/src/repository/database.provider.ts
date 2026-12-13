import * as mongoose from 'mongoose';

import { AppConfig } from '../app.config.provider';

export const DATABASE_CONNECTION = 'DATABASE_CONNECTION';

// Подключение к MongoDB по адресу из конфигурации
export const databaseProvider = {
  provide: DATABASE_CONNECTION,
  inject: ['CONFIG'],
  useFactory: (config: AppConfig): Promise<typeof mongoose> =>
    mongoose.connect(config.database.url),
};
