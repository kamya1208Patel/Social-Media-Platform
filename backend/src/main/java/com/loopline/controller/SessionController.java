package com.loopline.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import com.loopline.dto.Api;
import com.loopline.service.AccountService;
import com.loopline.service.SocialService;

@RestController
@RequestMapping("/api/session")
public class SessionController {
    private static final String ACCOUNT = "handle";
    private final AccountService accounts;
    private final SocialService social;
    private final boolean demoEnabled;

    public SessionController(AccountService accounts, SocialService social,
            @Value("${loopline.demo-enabled}") boolean demoEnabled) {
        this.accounts = accounts;
        this.social = social;
        this.demoEnabled = demoEnabled;
    }

    @GetMapping
    public Api.Session session(HttpServletRequest request) {
        String handle = current(request);
        return new Api.Session(handle == null ? null : social.profile(handle, handle), demoEnabled);
    }

    @PostMapping("/register")
    public Api.Session register(@Valid @RequestBody Api.Registration data, HttpServletRequest request) {
        return start(accounts.register(data), request);
    }

    @PostMapping("/login")
    public Api.Session login(@Valid @RequestBody Api.Login data, HttpServletRequest request) {
        return start(accounts.login(data), request);
    }

    @PostMapping("/demo")
    public Api.Session demo(HttpServletRequest request) {
        if (!demoEnabled) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Demo access is disabled.");
        return start("loopline_demo", request);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
    }

    static String requireUser(HttpServletRequest request) {
        String handle = current(request);
        if (handle == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in to continue.");
        return handle;
    }

    private static String current(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        return session == null ? null : (String) session.getAttribute(ACCOUNT);
    }

    private Api.Session start(String handle, HttpServletRequest request) {
        logout(request);
        request.getSession(true).setAttribute(ACCOUNT, handle);
        return session(request);
    }
}
