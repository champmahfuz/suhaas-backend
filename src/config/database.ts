import { config } from "./index";

export const databaseConfig = {
  url: config.mongoose.url,
  options: {
    autoIndex: true,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  },
};

// Export Mongoose connection settings
export const mongooseConfig = {
  connectionOptions: {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  },
};
