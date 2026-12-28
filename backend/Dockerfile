# Multi-stage build for IELTS HUST Core LMS Backend (Spring Boot 4.1.2 / Java 21)
FROM maven:3.9.9-eclipse-temurin-21-jammy AS builder
WORKDIR /build

COPY maven-settings.xml /root/.m2/settings.xml
COPY pom.xml ./
RUN mvn dependency:go-offline -B -Dmaven.artifact.threads=5 || true

COPY src ./src
RUN mvn clean package -DskipTests -B -Dmaven.artifact.threads=5

FROM eclipse-temurin:21-jre-jammy AS runtime
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd -r appgroup && useradd -r -g appgroup appuser \
    && mkdir -p /app/data/speaking /app/data/uploads \
    && chown -R appuser:appgroup /app

COPY --from=builder /build/target/*.jar /app/app.jar
RUN java -Djarmode=tools -jar /app/app.jar extract --destination /app/extracted \
    && rm -f /app/app.jar \
    && chown -R appuser:appgroup /app/extracted

USER appuser
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD sh -c "curl -fsS http://localhost:${PORT:-8080}/actuator/health || exit 1"

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:TieredStopAtLevel=1", "-Dspring.jmx.enabled=false", "-jar", "/app/extracted/app.jar"]
