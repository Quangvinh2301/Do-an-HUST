package com.hust.ielts.db;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import tools.jackson.databind.json.JsonMapper;

class SeedDataSqlTest {

    private static final List<String> ALL_TABLES = List.of(
            "users",
            "courses",
            "enrollments",
            "sections",
            "lessons",
            "lesson_progress",
            "exercises",
            "question_groups",
            "questions",
            "question_options",
            "user_submissions",
            "question_answers",
            "final_exam_sessions",
            "study_sessions",
            "attention_events"
    );

    private static final Pattern UUID_LITERAL =
            Pattern.compile("'([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})'");

    private static final Pattern JSONB_LITERAL = Pattern.compile("'(\\[.*?\\]|\\{.*?\\})'::jsonb");

    private static final Pattern INSERT_BLOCK = Pattern.compile(
            "INSERT INTO\\s+(\\w+)\\s*\\(([^)]+)\\)\\s*VALUES\\s*(.*?)\\s*ON CONFLICT",
            Pattern.DOTALL);

    @Test
    void seedScriptCoversAll15TablesWithValidColumnCountsUuidsAndJsonb() throws IOException {
        ClassPathResource resource = new ClassPathResource("db/seed/V9003__seed_full_lms_data.sql");
        String rawSql = resource.getContentAsString(StandardCharsets.UTF_8);
        String sql = rawSql.replaceAll("(?m)^\\s*--.*$", "");

        for (String table : ALL_TABLES) {
            assertTrue(sql.contains("INSERT INTO " + table + " "),
                    "Missing INSERT INTO statement for table: " + table);
        }

        Matcher insertMatcher = INSERT_BLOCK.matcher(sql);
        int blockCount = 0;
        while (insertMatcher.find()) {
            String table = insertMatcher.group(1);
            int expectedColumns = countTopLevelItems(insertMatcher.group(2));
            String valuesSection = insertMatcher.group(3);
            assertEveryTupleMatchesColumnCount(table, expectedColumns, valuesSection);
            blockCount++;
        }
        assertEquals(ALL_TABLES.size(), blockCount, "Expected one INSERT block per table");

        Matcher uuidMatcher = UUID_LITERAL.matcher(sql);
        int uuidCount = 0;
        while (uuidMatcher.find()) {
            String rawUuid = uuidMatcher.group(1);
            assertDoesNotThrow(() -> UUID.fromString(rawUuid), "Invalid UUID: " + rawUuid);
            uuidCount++;
        }
        assertTrue(uuidCount > 50, "Expected seeded UUIDs across all tables");

        JsonMapper mapper = JsonMapper.builder().build();
        Matcher jsonbMatcher = JSONB_LITERAL.matcher(sql);
        int jsonbCount = 0;
        while (jsonbMatcher.find()) {
            String rawJson = jsonbMatcher.group(1);
            assertDoesNotThrow(() -> mapper.readTree(rawJson), "Invalid JSONB payload: " + rawJson);
            jsonbCount++;
        }
        assertTrue(jsonbCount >= 9, "Expected valid JSONB literals in seed script");
    }

    @Test
    void expandedCoursesSeedScriptHasValidTuplesAndUuids() throws IOException {
        ClassPathResource resource = new ClassPathResource("db/seed/V9006__seed_expanded_ielts_courses.sql");
        String rawSql = resource.getContentAsString(StandardCharsets.UTF_8);
        String sql = rawSql.replaceAll("(?m)^\\s*--.*$", "");

        List<String> expectedTables = List.of(
                "courses", "sections", "lessons", "exercises",
                "question_groups", "questions", "question_options");
        for (String table : expectedTables) {
            assertTrue(sql.contains("INSERT INTO " + table + " "),
                    "Missing INSERT INTO statement for table: " + table);
        }

        Matcher insertMatcher = INSERT_BLOCK.matcher(sql);
        int blockCount = 0;
        while (insertMatcher.find()) {
            String table = insertMatcher.group(1);
            int expectedColumns = countTopLevelItems(insertMatcher.group(2));
            String valuesSection = insertMatcher.group(3);
            assertEveryTupleMatchesColumnCount(table, expectedColumns, valuesSection);
            blockCount++;
        }
        assertEquals(expectedTables.size(), blockCount, "Expected one INSERT block per table in V9006");

        Matcher uuidMatcher = UUID_LITERAL.matcher(sql);
        int uuidCount = 0;
        while (uuidMatcher.find()) {
            String rawUuid = uuidMatcher.group(1);
            assertDoesNotThrow(() -> UUID.fromString(rawUuid), "Invalid UUID: " + rawUuid);
            uuidCount++;
        }
        assertTrue(uuidCount > 80, "Expected seeded UUIDs across expanded courses");
    }

    @Test
    void enrichDemo5TabAndAppealsSeedHasValidJsonbAndTuples() throws IOException {
        ClassPathResource resource = new ClassPathResource("db/seed/V9007__enrich_demo_5tab_and_appeals.sql");
        String rawSql = resource.getContentAsString(StandardCharsets.UTF_8);
        String sql = rawSql.replaceAll("(?m)^\\s*--.*$", "");

        assertTrue(sql.contains("upgraded_version"), "Expected 5-tab upgraded_version in V9007");
        assertTrue(sql.contains("sample_answer"), "Expected 5-tab sample_answer in V9007");
        assertTrue(sql.contains("appeal_status = 'PENDING'"), "Expected sample pending appeal in V9007");

        Matcher insertMatcher = INSERT_BLOCK.matcher(sql);
        int blockCount = 0;
        while (insertMatcher.find()) {
            String table = insertMatcher.group(1);
            int expectedColumns = countTopLevelItems(insertMatcher.group(2));
            String valuesSection = insertMatcher.group(3);
            assertEveryTupleMatchesColumnCount(table, expectedColumns, valuesSection);
            blockCount++;
        }
        assertEquals(2, blockCount, "Expected 2 INSERT blocks (enrollments, study_sessions) in V9007");

        JsonMapper mapper = JsonMapper.builder().build();
        Pattern multilineJsonb = Pattern.compile("'(\\[.*?\\]|\\{.*?\\})'::jsonb", Pattern.DOTALL);
        Matcher jsonbMatcher = multilineJsonb.matcher(sql);
        int jsonbCount = 0;
        while (jsonbMatcher.find()) {
            String rawJson = jsonbMatcher.group(1);
            assertDoesNotThrow(() -> mapper.readTree(rawJson), "Invalid JSONB payload in V9007");
            jsonbCount++;
        }
        assertTrue(jsonbCount >= 8, "Expected valid JSONB payloads in V9007");
    }

    private static void assertEveryTupleMatchesColumnCount(String table, int expectedColumns, String valuesSection) {
        int i = 0;
        int len = valuesSection.length();
        int rowIndex = 0;
        while (i < len) {
            if (valuesSection.charAt(i) == '(') {
                int start = i + 1;
                int depth = 1;
                boolean inString = false;
                i++;
                while (i < len && depth > 0) {
                    char c = valuesSection.charAt(i);
                    if (c == '\'') {
                        if (inString && i + 1 < len && valuesSection.charAt(i + 1) == '\'') {
                            i++;
                        } else {
                            inString = !inString;
                        }
                    } else if (!inString) {
                        if (c == '(') {
                            depth++;
                        } else if (c == ')') {
                            depth--;
                        }
                    }
                    i++;
                }
                rowIndex++;
                String tupleContent = valuesSection.substring(start, i - 1);
                int actualValues = countTopLevelItems(tupleContent);
                assertEquals(expectedColumns, actualValues,
                        "Column/value count mismatch in table " + table + " row #" + rowIndex);
            } else {
                i++;
            }
        }
        assertTrue(rowIndex > 0, "Expected at least one VALUES row for table " + table);
    }

    private static int countTopLevelItems(String text) {
        int count = 1;
        int depth = 0;
        boolean inString = false;
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c == '\'') {
                if (inString && i + 1 < text.length() && text.charAt(i + 1) == '\'') {
                    i++;
                } else {
                    inString = !inString;
                }
            } else if (!inString) {
                if (c == '(') {
                    depth++;
                } else if (c == ')') {
                    depth--;
                } else if (c == ',' && depth == 0) {
                    count++;
                }
            }
        }
        return count;
    }
}
