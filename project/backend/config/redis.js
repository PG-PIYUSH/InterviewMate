const dotenv = require('dotenv');
dotenv.config()

// Create ioredis client for BullMQ compatibility
const IORedis = require('ioredis');
const ioredisClient = new IORedis({
    host: 'redis-15844.c246.us-east-1-4.ec2.cloud.redislabs.com',
    port: 15844,
    username: 'default',
    password: 'YZ0LGI0brQqbQLYe3KlSjh4TxMUOYvFr',
    maxRetriesPerRequest: null,
    retryDelayOnFailover: 100,
    enableReadyCheck: false,
    lazyConnect: true
});

ioredisClient.on('error', err => console.log('IORedis Client Error', err));

// Create Redis v5 client for direct operations
const {createClient} = require('redis');
const redisClient = createClient({
    username: 'default',
    password: 'YZ0LGI0brQqbQLYe3KlSjh4TxMUOYvFr',
    socket: {
        host: 'redis-15844.c246.us-east-1-4.ec2.cloud.redislabs.com',
        port: 15844
    }
});

redisClient.on('error', err => console.log('Redis Client Error', err));

redisClient.connect();

module.exports = { 
    redisConfig: ioredisClient, 
    client: redisClient,
    ioredis: ioredisClient 
};
