package com.mimibloom;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MimiBloomApiIntegrationTest {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    ObjectMapper objectMapper;

    @Test
    void fullPinkDiaryUserJourneyWorksEndToEnd() throws Exception {
        LocalDate start = LocalDate.now().minusDays(2);
        String onboardBody = """
                {
                  "displayName": "Алиса",
                  "petType": "BUNNY",
                  "petName": "Мими",
                  "defaultCycleLength": 28,
                  "defaultPeriodLength": 5,
                  "lastPeriodStartDate": "%s",
                  "pinCode": "1234"
                }
                """.formatted(start);

        String onboardRes = mockMvc.perform(post("/api/v1/auth/onboard")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(onboardBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").value("Алиса"))
                .andExpect(jsonPath("$.hasPin").value(true))
                .andReturn().getResponse().getContentAsString();

        JsonNode profileNode = objectMapper.readTree(onboardRes);
        String token = profileNode.get("diaryToken").asText();

        // Dashboard reflects active menstruation + ovulation forecast
        mockMvc.perform(get("/api/v1/dashboard").header("X-Diary-Token", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cycle.phase").value("MENSTRUATION"))
                .andExpect(jsonPath("$.cycle.periodActive").value(true))
                .andExpect(jsonPath("$.cycle.ovulationDate").isNotEmpty())
                .andExpect(jsonPath("$.cycle.fertileStart").isNotEmpty())
                .andExpect(jsonPath("$.cycle.pregnancyChance").value("LOW"))
                .andExpect(jsonPath("$.companion.petType").value("BUNNY"))
                .andExpect(jsonPath("$.companion.heartsBalance").value(40));

        // Verify PIN
        mockMvc.perform(post("/api/v1/profile/pin/verify")
                        .header("X-Diary-Token", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"pinCode\":\"1234\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true));

        // Save daily log with sex activity and earn +10 hearts
        String logBody = """
                {
                  "flowLevel": "MEDIUM",
                  "moodCode": "COZY",
                  "symptoms": ["CRAMPS", "CHOCOLATE"],
                  "waterCups": 5,
                  "painLevel": 2,
                  "sexActivity": "PROTECTED",
                  "diaryNote": "Хочу тёплый пледик и клубнику"
                }
                """;
        mockMvc.perform(put("/api/v1/logs/" + LocalDate.now())
                        .header("X-Diary-Token", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(logBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.heartsEarned").value(10))
                .andExpect(jsonPath("$.sexActivity").value("PROTECTED"))
                .andExpect(jsonPath("$.symptoms[0]").value("CRAMPS"));

        // Buy Rose Crown in boutique (20 hearts -> balance 50 - 20 = 30)
        mockMvc.perform(post("/api/v1/companion/shop/select")
                        .header("X-Diary-Token", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"itemId\":\"rose-crown\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.equippedAccessory").value("rose-crown"))
                .andExpect(jsonPath("$.heartsBalance").value(30));

        // Analytics & Export
        mockMvc.perform(get("/api/v1/analytics").header("X-Diary-Token", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCyclesLogged").value(1))
                .andExpect(jsonPath("$.totalLogsCount").value(1))
                .andExpect(jsonPath("$.protectedSexCount").value(1));

        mockMvc.perform(get("/api/v1/export").header("X-Diary-Token", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.app").value("MimiBloom"));
    }
}
