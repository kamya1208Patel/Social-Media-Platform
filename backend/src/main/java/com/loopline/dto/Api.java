package com.loopline.dto;

import java.time.Instant;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class Api {
    private Api() {}

    public record Registration(@NotBlank @Pattern(regexp = "[a-zA-Z0-9_]{3,24}") String handle,
        @NotBlank @Size(max = 60) String name, @NotBlank @Size(min = 8, max = 72) String password) {}
    public record Login(@NotBlank @Size(max = 24) String handle, @NotBlank @Size(max = 72) String password) {}
    public record ProfileEdit(@NotBlank @Size(max = 60) String name,
        @Size(max = 280) String bio, @Size(max = 2048) String avatarUrl) {}
    public record NewPost(@Size(max = 1000) String text, @Size(max = 2048) String imageUrl) {}
    public record NewComment(@NotBlank @Size(max = 500) String text) {}
    public record Toggle(@NotNull Boolean active) {}
    public record Person(String handle, String name, String avatarUrl) {}
    public record Profile(String handle, String name, String bio, String avatarUrl,
        long posts, long followers, long following, boolean followed) {}
    public record CommentView(String id, Person author, String text, Instant createdAt) {}
    public record PostView(String id, Person author, String text, String imageUrl, Instant createdAt,
        long likes, long commentCount, boolean liked, CommentView latestComment) {}
    public record SearchResult(java.util.List<Profile> people, java.util.List<PostView> posts) {}
    public record LikeState(boolean active, long count) {}
    public record Session(Profile user, boolean demoEnabled) {}
}
