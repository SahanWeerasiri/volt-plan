FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Install system dependencies (historically required by WeasyPrint). Current PDF flow uses ReportLab (pure-Python), so these packages are optional for that path.
RUN apt-get update \
	&& apt-get install -y --no-install-recommends \
	build-essential \
	pkg-config \
	libcairo2 \
	libcairo2-dev \
	libpango-1.0-0 \
	libpango1.0-dev \
	libgdk-pixbuf-2.0-0 \
	libffi-dev \
	libjpeg62-turbo-dev \
	libpng-dev \
	zlib1g-dev \
	libxml2 \
	libxml2-dev \
	libxslt1-dev \
	fonts-liberation \
	fontconfig \
	shared-mime-info \
	&& rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
