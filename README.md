# Photo Gallery Svelte 5

A modern, responsive photo gallery application built with **Svelte 5** and **Tailwind CSS 4**. Designed for self-hosting on local servers (e.g., Armbian/Raspberry Pi) with integrated Nginx and Docker support.

## Features

- 📁 **Folder-based Navigation**: Easily browse through your photo collection using a hierarchical folder tree.
- 🔍 **Real-time Search**: Quickly find photos by name or path.
- 📱 **Responsive Design**: Optimized for both desktop and mobile viewing.
- 🚀 **Performance Focused**: Built with Svelte 5 for lightning-fast interactions and minimal bundle size.
- 🛠️ **Production Ready**: Pre-configured with Docker and Nginx for easy deployment.

## Tech Stack

- **Frontend**: [Svelte 5](https://svelte.dev/), [SvelteKit](https://kit.svelte.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Data Persistence**: SQLite (configured for `/app/data`)
- **Reverse Proxy**: [Nginx](https://www.nginx.com/)
- **Containerization**: [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/)

## Development

### Prerequisites

- Node.js (Latest LTS recommended)
- npm, pnpm, or yarn

### Getting Started

1. Clone the repository and navigate to the project directory:
   ```bash
   cd my-photo-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

> [!NOTE]
> The application expects a backend API running at `http://192.168.0.118:3000` by default (see [src/routes/+page.svelte](file:///g:/Photo/my-photo-app/my-photo-app/src/routes/+page.svelte)). Ensure your backend is configured and accessible.

## Production / Deployment

The project is optimized for deployment using Docker Compose.

### Build and Run

To create and start the production containers:

```bash
docker-compose up -d --build
```

### Configuration Details

- **Docker**: Uses a multi-stage build (see `Dockerfile`) targeting the `runner` stage for a lightweight production image.
- **Nginx**: Configured as a reverse proxy, serving static assets from `./build/client` and proxying application requests to the SvelteKit service.
- **SQLite**: Data is persisted in a volume mapped to `./data/sqlite` on the host.

See [docker-compose.yml](file:///g:/Photo/my-photo-app/my-photo-app/docker-compose.yml) and [nginx/nginx.conf](file:///g:/Photo/my-photo-app/my-photo-app/nginx/nginx.conf) for more details.
