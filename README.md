# Example RabbitMQ Service

A Node.js application demonstrating advanced RabbitMQ messaging patterns, including Work Queues, Direct Exchanges, and QoS Prefetching, integrated with Express.js and Node.js Clustering.

## 🚀 Features

- **Node.js Clustering**: Automatically forks worker processes based on available CPU cores for high availability and load balancing.
- **Robust Connection Handling**: Implements automatic retry logic for RabbitMQ connections.
- **Messaging Patterns**:
  - **Standard Work Queues**: Parallel processing for high-throughput tasks (`Orders`, `Users`).
  - **Strict Sequential Processing**: Enforces "One-at-a-time" (Prefetch 1) processing for tasks requiring strict ordering (`StartOrder`).
  - **Direct Exchange Routing**: Routes messages to specific destination queues (`Server A`, `Server B`) using Routing Keys.

## 🛠 Prerequisites

- [Node.js](https://nodejs.org/) (v14+ recommended)
- [RabbitMQ Server](https://www.rabbitmq.com/) running locally or accessible remotely.

## 📦 Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd example-rabbitmq
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## ⚙️ Configuration

The application uses `dotenv` for configuration. You can create a `.env` file in the root directory:

```env
PORT=3000
RABBITMQ_URL=amqp://localhost
```

- **PORT**: The port the Express server will listen on (default: `3000`).
- **RABBITMQ_URL**: The connection string for your RabbitMQ instance.

## ▶️ Running the Application

Start the application in development mode (with hot-reload using `nodemon`):

```bash
npm run dev
```

The application will start in **Cluster Mode**:
- A **Master** process will start.
- **Worker** processes will be forked (one per CPU core).
- Each worker connects to RabbitMQ and listens for API requests.

## 📡 API Endpoints & Queues

### 1. General Orders
- **Endpoint**: `POST /api/orders`
- **Queue**: `orders_queue`
- **Pattern**: Work Queue (Prefetch 10) - Processed in parallel.

### 2. User Processing
- **Endpoint**: `POST /api/users`
- **Queue**: `users_queue`
- **Pattern**: Work Queue (Prefetch 10) - Processed in parallel.

### 3. Start Order (Strict)
- **Endpoint**: `POST /api/start-order`
- **Queue**: `start_order_queue`
- **Pattern**: **Strict Sequential** (Prefetch 1). Ensures only one message is processed at a time per consumer to maintain order.

### 4. Branch Orders (Routing)
- **Endpoint**: `POST /api/branch-orders`
- **Body Parameter**: `branch` ('A' or 'B')
- **Exchange**: `branch_exchange` (Type: `direct`)
- **Queues**: 
  - `queue_server_A` (Routing Key: `branch_A`)
  - `queue_server_B` (Routing Key: `branch_B`)
- **Pattern**: Direct Routing. Messages are routed to specific queues based on the branch ID.

## 📂 Project Structure

- **src/index.js**: Entry point. Sets up Clustering, Express routes, and starts RabbitMQ consumers.
- **src/config/rabbitmq.js**: Manages RabbitMQ connection and channel creation.
- **src/services/producer.js**: Helper service to publish messages to queues or exchanges.
- **src/services/consumer.js**: Universal consumer logic with error handling and retry mechanism.
- **src/processors/**: Business logic for handling messages from each queue.
- **src/routes/**: Express route definitions.

## 🛡️ Error Handling

- **Transient Errors**: If a message processing fails, the consumer logs the error and **requeues** the message after a 3-second delay (NACK with requeue), preventing hot-loops.
