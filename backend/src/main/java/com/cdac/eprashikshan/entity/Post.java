package com.cdac.eprashikshan.entity;

import com.cdac.eprashikshan.model.PostType;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "posts")
@Data
public class Post {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String content;

    @Column(columnDefinition = "TEXT") // <--- ADD THIS
    private String imagePath;

    @Enumerated(EnumType.STRING)
    private PostType type; // DOUBT, ANNOUNCEMENT, POLL

    private boolean isResolved = false; // Green tick logic

    @ManyToOne
    @JoinColumn(name = "author_id")
    private User author;

    // One Post -> Many Poll Options (if it's a poll)
    @OneToMany(mappedBy = "post", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PollOption> pollOptions = new ArrayList<>();

    // One Post -> Many Comments
    @OneToMany(mappedBy = "post", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("post") // Prevent infinite recursion
    private List<Comment> comments = new ArrayList<>();

    private LocalDateTime createdAt;

    public Post() {
        this.createdAt = LocalDateTime.now();
    }
}