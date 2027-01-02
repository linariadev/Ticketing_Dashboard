package com.university.ticketbooking.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class SessionControllerTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void profileFollowsTheSessionAccount() throws Exception {
        mvc.perform(put("/api/session").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"X\"}"))
                .andExpect(status().isUnauthorized());

        MockHttpSession session = (MockHttpSession) mvc.perform(post("/api/session").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Amal\",\"email\":\"amal@example.com\"}"))
                .andExpect(status().isOk()).andReturn().getRequest().getSession(false);

        mvc.perform(put("/api/session").session(session).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Amal B\",\"city\":\"Tanger\"}"))
                .andExpect(status().isOk());
        mvc.perform(get("/api/session").session(session))
                .andExpect(jsonPath("$.name").value("Amal B"))
                .andExpect(jsonPath("$.city").value("Tanger"));

        mvc.perform(delete("/api/session").session(session)).andExpect(status().isNoContent());
        mvc.perform(get("/api/session")).andExpect(status().isNoContent());
    }
}
