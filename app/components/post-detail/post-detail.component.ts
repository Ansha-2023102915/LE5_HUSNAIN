import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Post } from '../../models/post.model';

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './post-detail.component.html',
})
export class PostDetailComponent implements OnInit {
  post: Post | undefined;
  id: number = 0;
  loading = true;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef  // Add this
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.id = Number(params['id']);
      console.log('=== POST DETAIL PAGE ===');
      console.log('Post ID from URL:', this.id);

      if (this.id > 0) {
        this.fetchPost();
      } else {
        this.error = 'Invalid post ID';
        this.loading = false;
      }
    });
  }

  fetchPost(): void {
    this.loading = true;
    this.error = '';

    const url = `http://localhost:5258/api/Post/details/${this.id}`;
    console.log('Fetching from URL:', url);

    this.http.get<any>(url).subscribe({
      next: (data) => {
        console.log('=== API RESPONSE ===');
        console.log('Raw data:', data);

        if (data) {
          this.post = {
            id: data.id,
            title: data.title,
            content: data.content,
            author: data.username || data.userName || 'Unknown',
            datePosted: data.createdAt ? new Date(data.createdAt) : new Date()
          };

          console.log('Mapped post:', this.post);
          this.loading = false;
          this.cdr.detectChanges();  // Force change detection
        } else {
          this.error = 'Post not found';
          this.loading = false;
        }
      },
      error: (error) => {
        console.error('=== API ERROR ===');
        console.error('Status:', error.status);
        console.error('Message:', error.message);

        this.error = 'Failed to load post. Please try again.';
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }
}
