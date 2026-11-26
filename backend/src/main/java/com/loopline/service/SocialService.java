package com.loopline.service;

import java.net.URI;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.loopline.dto.Api;
import com.loopline.model.*;
import com.loopline.repository.*;

@Service
public class SocialService {
    private final UserRepository users;
    private final PostRepository posts;
    private final CommentRepository comments;
    private final FollowRepository follows;
    private final LikeRepository likes;

    public SocialService(UserRepository users, PostRepository posts, CommentRepository comments,
            FollowRepository follows, LikeRepository likes) {
        this.users = users;
        this.posts = posts;
        this.comments = comments;
        this.follows = follows;
        this.likes = likes;
    }

    public Api.Profile profile(String viewer, String handle) {
        return profile(viewer, user(AccountService.normalize(handle)));
    }

    private Api.Profile profile(String viewer, User user) {
        String handle = user.handle();
        return new Api.Profile(handle, user.name(), user.bio(), user.avatarUrl(), posts.countByAuthor(handle),
            follows.countByFollowed(handle), follows.countByFollower(handle), follows.existsById(viewer + ":" + handle));
    }

    public Api.Profile edit(String viewer, Api.ProfileEdit data) {
        User current = user(viewer);
        User updated = users.save(new User(viewer, data.name().strip(), clean(data.bio()),
            imageUrl(data.avatarUrl()), current.passwordHash()));
        return profile(viewer, updated);
    }

    public List<Api.Profile> suggestions(String viewer) {
        return users.findTop12ByHandleNotOrderByName(viewer).stream()
            .filter(person -> !follows.existsById(viewer + ":" + person.handle()))
            .limit(4).map(person -> profile(viewer, person)).toList();
    }

    public Api.Profile follow(String viewer, String handle, boolean active) {
        String target = user(AccountService.normalize(handle)).handle();
        if (viewer.equals(target)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot follow your own profile.");
        }
        String id = viewer + ":" + target;
        if (active) follows.save(new Follow(id, viewer, target));
        else follows.deleteById(id);
        return profile(viewer, target);
    }

    public List<Api.PostView> feed(String viewer, boolean following) {
        if (!following) return views(viewer, posts.findTop50ByOrderByCreatedAtDesc());
        var handles = follows.findByFollower(viewer).stream().map(Follow::followed).toList();
        return handles.isEmpty() ? List.of() : views(viewer, posts.findTop50ByAuthorInOrderByCreatedAtDesc(handles));
    }

    public List<Api.PostView> profilePosts(String viewer, String handle) {
        return views(viewer, posts.findTop50ByAuthorOrderByCreatedAtDesc(user(AccountService.normalize(handle)).handle()));
    }

    public Api.SearchResult search(String viewer, String query) {
        String term = query.strip();
        if (term.isEmpty()) {
            return new Api.SearchResult(suggestions(viewer), feed(viewer, false));
        }
        String handle = term.startsWith("@") && term.length() > 1 ? term.substring(1) : term;
        var people = users.findTop30ByNameContainingIgnoreCaseOrHandleContainingIgnoreCaseOrderByName(term, handle);
        return new Api.SearchResult(people.stream().map(person -> profile(viewer, person)).toList(),
            views(viewer, posts.findTop50ByTextContainingIgnoreCaseOrderByCreatedAtDesc(term)));
    }

    public Api.PostView create(String viewer, Api.NewPost data) {
        String content = clean(data.text());
        String image = imageUrl(data.imageUrl());
        if (content.isEmpty() && image.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Add some text or an image.");
        }
        return view(viewer, posts.insert(new Post(UUID.randomUUID().toString(), viewer, content, image, Instant.now())));
    }

    public Api.LikeState like(String viewer, String id, boolean active) {
        post(id);
        String key = id + ":" + viewer;
        if (active) likes.save(new Like(key, id));
        else likes.deleteById(key);
        return new Api.LikeState(active, likes.countByPostId(id));
    }

    public List<Api.CommentView> comments(String id) {
        post(id);
        return comments.findByPostIdOrderByCreatedAtAsc(id).stream().map(this::commentView).toList();
    }

    public Api.CommentView comment(String viewer, String id, Api.NewComment data) {
        post(id);
        return commentView(comments.insert(new Comment(UUID.randomUUID().toString(), id, viewer,
            data.text().strip(), Instant.now())));
    }

    private List<Api.PostView> views(String viewer, List<Post> found) {
        return found.stream().map(post -> view(viewer, post)).toList();
    }

    private Api.PostView view(String viewer, Post post) {
        Comment latest = comments.findFirstByPostIdOrderByCreatedAtDesc(post.id());
        return new Api.PostView(post.id(), person(post.author()), post.text(), post.imageUrl(), post.createdAt(),
            likes.countByPostId(post.id()), comments.countByPostId(post.id()), likes.existsById(post.id() + ":" + viewer),
            latest == null ? null : commentView(latest));
    }

    private Api.CommentView commentView(Comment comment) {
        return new Api.CommentView(comment.id(), person(comment.author()), comment.text(), comment.createdAt());
    }

    private Api.Person person(String handle) {
        User author = user(handle);
        return new Api.Person(handle, author.name(), author.avatarUrl());
    }

    private User user(String handle) {
        return users.findById(handle).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found."));
    }

    private Post post(String id) {
        return posts.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found."));
    }

    private static String clean(String value) {
        return value == null ? "" : value.strip();
    }

    private static String imageUrl(String input) {
        String value = clean(input);
        if (value.isEmpty()) return value;
        try {
            URI uri = URI.create(value);
            if ("https".equalsIgnoreCase(uri.getScheme()) && uri.getHost() != null && uri.getUserInfo() == null) {
                return value;
            }
        } catch (IllegalArgumentException ignored) {
            // Return the same validation response for malformed and unsupported URLs.
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid HTTPS image URL.");
    }
}
