package com.hust.ielts.security;

import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

class DevSeedPasswordTest {

    private static final String DEV_SEED_BCRYPT_HASH =
            "$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW";

    @Test
    void devSeedHashMatchesPassword() {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        assertTrue(encoder.matches("password", DEV_SEED_BCRYPT_HASH));
    }
}
