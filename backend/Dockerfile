# Multi-stage build for IELTS HUST Core LMS Backend (Spring Boot 4.1.2 / Java 21)
FROM eclipse-temurin:21-jdk-jammy AS builder
WORKDIR /build

COPY mvnw pom.xml ./
COPY .mvn ./.mvn
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B

COPY src ./src
RUN ./mvnw clean package -DskipTests -B

FROM eclipse-temurin:21-jre-jammy AS runtime
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd -r appgroup && useradd -r -g appgroup appuser \
    && mkdir -p /app/data/speaking /app/data/uploads \
    && chown -R appuser:appgroup /app

COPY --from=builder /build/target/*.jar /app/app.jar

USER appuser
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD sh -c "curl -fsS http://localhost:${PORT:-8080}/actuator/health || exit 1"

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=60.0", "-jar", "/app/app.jar"]
