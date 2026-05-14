const { Worker } = require('bullmq');
const { saveInterviewQuestions } = require('../../controllers/aiController'); 
const { redisConfig } = require('../../config/redis');

class QuestionDBSaverWorker {
  constructor() {
    this.worker = null;
  }

  /**
   * Initialize the question DB saver worker
   */
  initialize() {
    this.worker = new Worker(
      'interview-questions',
      async job => {
        if (job.name === 'saveQuestions') {
          const { questions, meta } = job.data;
          console.log('Processing job:', job.id);
          await saveInterviewQuestions(questions, meta);
          console.log('Saved to DB:', job.id);
        }
      },
      {
        connection: redisConfig
      }
    );

    this.worker.on('completed', job => {
      console.log(`Job ${job.id} completed`);
    });

    this.worker.on('failed', (job, err) => {
      console.error(`Job ${job.id} failed:`, err);
    });

    this.worker.on('error', (err) => {
      console.error('Question DB Saver worker error:', err);
    });
  }

  /**
   * Stop the worker
   */
  async stop() {
    if (this.worker) {
      await this.worker.close();
      console.log('Question DB Saver worker stopped');
    }
  }
}

// Create and export worker instance
const questionDBSaverWorker = new QuestionDBSaverWorker();

// Auto-initialize if this file is run directly
if (require.main === module) {
  questionDBSaverWorker.initialize();
  console.log('Question DB Saver worker started');
}

module.exports = questionDBSaverWorker;
