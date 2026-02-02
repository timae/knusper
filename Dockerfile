# Eigebroetlerei - Static Site Dockerfile
# Serves static files using Python's http.server
# Respects $PORT environment variable for Deplo.io

FROM python:3.11-alpine

# Set working directory
WORKDIR /app

# Copy all static files
COPY . .

# Expose default port (will be overridden by $PORT)
EXPOSE 8080

# Use shell form to allow $PORT expansion
# Default to 8080 if PORT not set
CMD python -m http.server ${PORT:-8080} --bind 0.0.0.0
