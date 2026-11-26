package com.loopline.controller;

import java.util.List;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.loopline.dto.Api;
import com.loopline.service.SocialService;
import static com.loopline.controller.SessionController.requireUser;

@RestController
@RequestMapping("/api")
public class SocialController {
    private final SocialService social;

    public SocialController(SocialService social) {
        this.social = social;
    }

    @GetMapping("/feed")
    public List<Api.PostView> feed(@RequestParam(defaultValue = "false") boolean following, HttpServletRequest request) {
        return social.feed(requireUser(request), following);
    }

    @GetMapping("/profiles/suggested")
    public List<Api.Profile> suggestions(HttpServletRequest request) {
        return social.suggestions(requireUser(request));
    }

    @GetMapping("/profiles/{handle}")
    public Api.Profile profile(@PathVariable String handle, HttpServletRequest request) {
        return social.profile(requireUser(request), handle);
    }

    @GetMapping("/profiles/{handle}/posts")
    public List<Api.PostView> profilePosts(@PathVariable String handle, HttpServletRequest request) {
        return social.profilePosts(requireUser(request), handle);
    }

    @PutMapping("/profiles/me")
    public Api.Profile edit(@Valid @RequestBody Api.ProfileEdit data, HttpServletRequest request) {
        return social.edit(requireUser(request), data);
    }

    @PutMapping("/profiles/{handle}/follow")
    public Api.Profile follow(@PathVariable String handle, @Valid @RequestBody Api.Toggle data, HttpServletRequest request) {
        return social.follow(requireUser(request), handle, data.active());
    }

    @GetMapping("/search")
    public Api.SearchResult search(@RequestParam(defaultValue = "") @Size(max = 100) String q, HttpServletRequest request) {
        return social.search(requireUser(request), q);
    }

    @PostMapping("/posts")
    @ResponseStatus(HttpStatus.CREATED)
    public Api.PostView post(@Valid @RequestBody Api.NewPost data, HttpServletRequest request) {
        return social.create(requireUser(request), data);
    }

    @PutMapping("/posts/{id}/like")
    public Api.LikeState like(@PathVariable String id, @Valid @RequestBody Api.Toggle data, HttpServletRequest request) {
        return social.like(requireUser(request), id, data.active());
    }

    @GetMapping("/posts/{id}/comments")
    public List<Api.CommentView> comments(@PathVariable String id, HttpServletRequest request) {
        requireUser(request);
        return social.comments(id);
    }

    @PostMapping("/posts/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public Api.CommentView comment(@PathVariable String id, @Valid @RequestBody Api.NewComment data, HttpServletRequest request) {
        return social.comment(requireUser(request), id, data);
    }
}
