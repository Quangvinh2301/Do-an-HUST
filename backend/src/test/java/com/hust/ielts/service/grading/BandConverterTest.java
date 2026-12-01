package com.hust.ielts.service.grading;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import com.hust.ielts.enums.SkillType;
import org.junit.jupiter.api.Test;

class BandConverterTest {

    private final BandConverter converter = new BandConverter();

    @Test
    void convertsListeningAndReadingScoresToBands() {
        assertEquals(9.0, converter.convert(SkillType.LISTENING, 39, 40));
        assertEquals(7.0, converter.convert(SkillType.LISTENING, 30, 40));
        assertEquals(6.5, converter.convert(SkillType.READING, 27, 40));
        assertEquals(0.0, converter.convert(SkillType.READING, 0, 40));
        assertEquals(7.0, converter.convert(SkillType.READING, 15, 20));
        assertNull(converter.convert(SkillType.WRITING, 10, 10));
    }
}
