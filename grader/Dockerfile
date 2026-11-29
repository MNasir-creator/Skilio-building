# Grading sandbox image for the Docker backend (CI and self-hosting).
# Production uses E2B; this image mirrors it. NumPy and Pandas match the versions
# Pyodide 314.0.8 ships, so Run (browser) and Submit (server) behave the same.
FROM python:3.13-slim
RUN pip install --no-cache-dir numpy==2.4.6 pandas==3.0.2 \
 && rm -rf /root/.cache
COPY harness.py child.py runner.py /grader/
USER 65534:65534
WORKDIR /tmp
