# The image for npm run test:linux (scripts/test-linux.mjs): Linux, Node from .nvmrc, Chromium and the fonts of a GitHub Ubuntu runner.
# Chromium, not Google Chrome: Debian's Chromium runs natively on Apple Silicon (arm64) and on Intel. Google Chrome only exists for amd64.
# Measured on an Apple Silicon Mac: the whole suite took 41 s with Chromium, and 111 s with Google Chrome under amd64 emulation (8 CPUs).
# Both draw text the same Linux way, which is what catches font width problems.
ARG NODE=26
FROM node:${NODE}-trixie-slim
# fonts-dejavu-core and fonts-liberation come with Ubuntu and Google Chrome; fonts-noto-color-emoji draws emoji.
# No Comic Sans, like on GitHub. The game brings its own letters; these fonts draw the few symbols it doesn't (arrows, the heart).
RUN apt-get update && apt-get install -y --no-install-recommends chromium fonts-dejavu-core fonts-liberation fonts-noto-color-emoji \
  && rm -rf /var/lib/apt/lists/*
ENV CHROME_PATH=/usr/bin/chromium CI=true
WORKDIR /work
