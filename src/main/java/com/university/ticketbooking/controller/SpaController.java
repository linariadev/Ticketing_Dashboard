package com.university.ticketbooking.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Les adresses du site React renvoient index.html (rechargement de page, lien direct). */
@Controller
public class SpaController {

    @GetMapping({"/events", "/events/{id}", "/seats/{id}", "/account/{tab}",
            "/checkout", "/confirmation", "/resale", "/about", "/login", "/admin", "/admin/{page}"})
    public String index() {
        return "forward:/index.html";
    }
}
