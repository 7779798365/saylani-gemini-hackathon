const firebaseConfig = {
    apiKey: "AIzaSyAOJI3_jzGI0ZanjvrJ5sEiYUgfyfzvmv0",
    authDomain: "socialmediaapp-a938b.firebaseapp.com",
    projectId: "socialmediaapp-a938b",
    storageBucket: "socialmediaapp-a938b.appspot.com",
    messagingSenderId: "750148247722",
    appId: "1:750148247722:web:ea51f2fa5b2312fcecf0d3"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Logic for index.html
const loginContainer = document.getElementById('login-container');
const signupContainer = document.getElementById('signup-container');
const showSignup = document.getElementById('show-signup');
const showLogin = document.getElementById('show-login');
const signupForm = document.getElementById('signup-form');
const loginForm = document.getElementById('login-form');

if (showSignup) {
    showSignup.addEventListener('click', (e) => {
        e.preventDefault();
        loginContainer.style.display = 'none';
        signupContainer.style.display = 'block';
    });
}

if (showLogin) {
    showLogin.addEventListener('click', (e) => {
        e.preventDefault();
        signupContainer.style.display = 'none';
        loginContainer.style.display = 'block';
    });
}

if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;

        auth.createUserWithEmailAndPassword(email, password)
            .then((userCredential) => {
                const user = userCredential.user;
                // Create a user document in Firestore
                return db.collection('users').doc(user.uid).set({
                    displayName: name,
                    email: email,
                    bio: '',
                    photoURL: ''
                }).then(() => {
                    return user.updateProfile({
                        displayName: name
                    });
                });
            })
            .then(() => {
                alert('Signup successful! Please login.');
                showLogin.click();
            })
            .catch((error) => {
                alert(error.message);
            });
    });
}

if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        auth.signInWithEmailAndPassword(email, password)
            .then(() => {
                window.location.href = 'feed.html';
            })
            .catch((error) => {
                alert(error.message);
            });
    });
}

// Logic for feed.html, myposts.html, and profile.html
document.addEventListener('DOMContentLoaded', () => {
    auth.onAuthStateChanged(user => {
        const onFeed = window.location.pathname.endsWith('feed.html');
        const onMyPosts = window.location.pathname.endsWith('myposts.html');
        const onProfile = window.location.pathname.endsWith('profile.html');

        if (user) {
            if (onFeed) {
                setupFeedPage(user);
            } else if (onMyPosts) {
                setupMyPostsPage(user);
            } else if (onProfile) {
                setupProfilePage(user);
            }
        } else {
            if (onFeed || onMyPosts || onProfile) {
                window.location.href = 'index.html';
            }
        }
    });
});

function setupProfilePage(user) {
    const profilePic = document.getElementById('profile-pic');
    const profileUsername = document.getElementById('profile-username');
    const profileEmail = document.getElementById('profile-email');
    const profileBio = document.getElementById('profile-bio');
    const profileForm = document.getElementById('profile-form');
    const bioInput = document.getElementById('bio');
    const profilePicUrlInput = document.getElementById('profile-pic-url');
    const logoutBtn = document.getElementById('logout-btn');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');

    logoutBtn.addEventListener('click', () => {
        auth.signOut().then(() => {
            window.location.href = 'index.html';
        });
    });

    const setTheme = (theme) => {
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            themeToggleBtn.textContent = '☀️';
        } else {
            document.body.classList.remove('dark-mode');
            themeToggleBtn.textContent = '🌙';
        }
    };

    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        setTheme(currentTheme);
    }

    themeToggleBtn.addEventListener('click', () => {
        const newTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    });

    const userRef = db.collection('users').doc(user.uid);

    userRef.onSnapshot(doc => {
        if (doc.exists) {
            const userData = doc.data();
            profileUsername.textContent = userData.displayName;
            profileEmail.textContent = userData.email;
            profileBio.textContent = userData.bio || 'No bio yet.';
            bioInput.value = userData.bio || '';
            profilePicUrlInput.value = userData.photoURL || '';
            if (userData.photoURL) {
                profilePic.src = userData.photoURL;
            } else {
                profilePic.src = 'https://via.placeholder.com/150';
            }
        }
    });

    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newBio = bioInput.value;
        const newPhotoURL = profilePicUrlInput.value;

        userRef.update({
            bio: newBio,
            photoURL: newPhotoURL
        }).then(() => {
            alert('Profile updated successfully!');
        }).catch(error => {
            alert('Error updating profile: ' + error.message);
        });
    });
}


function renderSkeletons(container) {
    container.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        const skeleton = document.createElement('div');
        skeleton.classList.add('skeleton-post');
        skeleton.innerHTML = `
            <div class="post-header">
                <div class="skeleton avatar"></div>
                <div style="flex: 1; margin-left: 12px;">
                    <div class="skeleton title"></div>
                    <div class="skeleton text" style="width: 30%;"></div>
                </div>
            </div>
            <div class="skeleton text"></div>
            <div class="skeleton text" style="width: 80%;"></div>
        `;
        container.appendChild(skeleton);
    }
}

function setupMyPostsPage(user) {
    const userName = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');
    const postsContainer = document.getElementById('posts-container');
    const searchBar = document.getElementById('search-bar');
    const sortOptions = document.getElementById('sort-options');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    
    userName.textContent = user.displayName;

    logoutBtn.addEventListener('click', () => {
        auth.signOut().then(() => {
            window.location.href = 'index.html';
        });
    });

    const setTheme = (theme) => {
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            themeToggleBtn.textContent = '☀️';
        } else {
            document.body.classList.remove('dark-mode');
            themeToggleBtn.textContent = '🌙';
        }
    };

    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        setTheme(currentTheme);
    }

    themeToggleBtn.addEventListener('click', () => {
        const newTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    });

    let posts = [];
    let lastVisible;
    let isLoading = false;

    const renderPosts = (postsToRender, append = false) => {
        if (!append) {
            postsContainer.innerHTML = '';
        }
        
        // Remove skeletons if they exist
        const skeletons = postsContainer.querySelectorAll('.skeleton-post');
        skeletons.forEach(s => s.remove());

        if (postsToRender.length === 0 && !append) {
            postsContainer.innerHTML = '<p>You haven\'t created any posts yet.</p>';
            return;
        }

        postsToRender.forEach(post => {
            const postElement = document.createElement('div');
            postElement.classList.add('post');
            const postTimestamp = post.timestamp ? new Date(post.timestamp.toDate()).toLocaleString() : 'Just now';
            postElement.innerHTML = `
                <div class="post-header">
                    <div class="post-author">${post.authorName}</div>
                    <div class="post-timestamp">${postTimestamp}</div>
                </div>
                <div class="post-content">
                    <p>${post.text}</p>
                    ${post.imageUrl ? `<img src="${post.imageUrl}" alt="Post image">` : ''}
                </div>
                <div class="post-actions">
                    <div class="like-container">
                        <span class="like-btn ${post.likes.includes(user.uid) ? 'liked' : ''}" data-id="${post.id}">❤️</span>
                        <span class="like-counter">${post.likes.length}</span>
                    </div>
                    <div class="comment-container">
                        <span class="comment-btn" data-id="${post.id}">💬</span>
                        <span class="comment-counter">${post.commentCount || 0}</span>
                    </div>
                    ${post.author === user.uid ? `
                        <span class="edit-btn" data-id="${post.id}">✏️</span>
                        <span class="delete-btn" data-id="${post.id}">🗑️</span>
                    ` : ''}
                </div>
                <div class="comments-section" id="comments-${post.id}" style="display: none;">
                    <form class="comment-form" data-id="${post.id}">
                        <input type="text" placeholder="Write a comment..." required>
                        <button type="submit">Post</button>
                    </form>
                    <div class="comments-list"></div>
                </div>
            `;
            postsContainer.appendChild(postElement);
        });
    };

    const fetchPosts = async () => {
        if (isLoading) return;
        isLoading = true;
        let query = db.collection('posts')
                      .where('author', '==', user.uid)
                      .orderBy('timestamp', 'desc')
                      .limit(10);

        if (lastVisible) {
            query = query.startAfter(lastVisible);
        }

        const snapshot = await query.get();
        lastVisible = snapshot.docs[snapshot.docs.length - 1];
        const newPosts = await Promise.all(snapshot.docs.map(async doc => {
            const post = { id: doc.id, ...doc.data() };
            const commentsSnapshot = await db.collection('posts').doc(doc.id).collection('comments').get();
            post.commentCount = commentsSnapshot.size;
            return post;
        }));
        
        posts = posts.concat(newPosts);
        renderPosts(newPosts, true);
        isLoading = false;
    };

    renderSkeletons(postsContainer);
    fetchPosts();

    window.addEventListener('scroll', () => {
        if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 && !isLoading) {
            fetchPosts();
        }
    });

    postsContainer.addEventListener('click', async (e) => {
        const target = e.target;
        const postId = target.closest('.post')?.querySelector('.like-btn, .comment-btn, .edit-btn, .delete-btn')?.dataset.id;
        if (!postId) return;

        if (target.classList.contains('like-btn')) {
            const postRef = db.collection('posts').doc(postId);
            db.runTransaction(transaction => {
                return transaction.get(postRef).then(doc => {
                    if (!doc.exists) throw "Document does not exist!";
                    const newLikes = doc.data().likes.includes(user.uid)
                        ? doc.data().likes.filter(uid => uid !== user.uid)
                        : [...doc.data().likes, user.uid];
                    transaction.update(postRef, { likes: newLikes });
                    
                    const post = posts.find(p => p.id === postId);
                    post.likes = newLikes;
                    const postElement = target.closest('.post');
                    postElement.querySelector('.like-btn').classList.toggle('liked');
                    postElement.querySelector('.like-counter').textContent = newLikes.length;
                });
            });
        }

        if (target.classList.contains('comment-btn')) {
            const commentsSection = document.getElementById(`comments-${postId}`);
            const wasVisible = commentsSection.style.display === 'block';
            commentsSection.style.display = wasVisible ? 'none' : 'block';
            if (!wasVisible) {
                loadComments(postId, user);
            }
        }

        if (target.classList.contains('delete-btn')) {
            if (confirm('Are you sure you want to delete this post?')) {
                db.collection('posts').doc(postId).delete().then(() => {
                    posts = posts.filter(p => p.id !== postId);
                    target.closest('.post').remove();
                });
            }
        }

        if (target.classList.contains('edit-btn')) {
            const post = posts.find(p => p.id === postId);
            const newText = prompt('Edit your post:', post.text);
            if (newText !== null) {
                db.collection('posts').doc(postId).update({ text: newText }).then(() => {
                    post.text = newText;
                    target.closest('.post').querySelector('.post-content p').textContent = newText;
                });
            }
        }
    });

    postsContainer.addEventListener('submit', (e) => {
        if (e.target.classList.contains('comment-form')) {
            e.preventDefault();
            const postId = e.target.dataset.id;
            const input = e.target.querySelector('input');
            const text = input.value;
            if (text.trim() === '') return;

            db.collection('posts').doc(postId).collection('comments').add({
                text: text,
                author: user.uid,
                authorName: user.displayName,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            }).then(() => {
                input.value = '';
                // Optionally, you can increment a comment counter on the post document
            });
        }
    });
    
    // Note: Search and sort are disabled with infinite scroll for simplicity
    searchBar.disabled = true;
    sortOptions.disabled = true;
}

async function loadComments(postId, user) {
    const commentsList = document.querySelector(`#comments-${postId} .comments-list`);
    commentsList.innerHTML = 'Loading comments...';

    db.collection('posts').doc(postId).collection('comments').orderBy('timestamp', 'asc')
      .onSnapshot(snapshot => {
          commentsList.innerHTML = '';
          if (snapshot.empty) {
              commentsList.innerHTML = '<p>No comments yet.</p>';
          }
          snapshot.forEach(doc => {
              const comment = doc.data();
              const commentElement = document.createElement('div');
              commentElement.classList.add('comment');
              commentElement.innerHTML = `
                  <p><strong>${comment.authorName}</strong>: ${comment.text}</p>
                  ${comment.author === user.uid ? `<span class="delete-comment-btn" data-post-id="${postId}" data-comment-id="${doc.id}">🗑️</span>` : ''}
              `;
              commentsList.appendChild(commentElement);
          });
      });
}

document.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-comment-btn')) {
        const postId = e.target.dataset.postId;
        const commentId = e.target.dataset.commentId;
        if (confirm('Delete this comment?')) {
            db.collection('posts').doc(postId).collection('comments').doc(commentId).delete();
        }
    }
});

function setupFeedPage(user) {
    const userName = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');
    const createPostForm = document.getElementById('create-post-form');
    const postsContainer = document.getElementById('posts-container');
    const searchBar = document.getElementById('search-bar');
    const sortOptions = document.getElementById('sort-options');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const aiSuggestionBtn = document.getElementById('ai-suggestion-btn');
    const aiImageBtn = document.getElementById('ai-image-btn');

    userName.textContent = user.displayName;

    logoutBtn.addEventListener('click', () => {
        auth.signOut().then(() => {
            window.location.href = 'index.html';
        });
    });

    const setTheme = (theme) => {
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            themeToggleBtn.textContent = '☀️';
        } else {
            document.body.classList.remove('dark-mode');
            themeToggleBtn.textContent = '🌙';
        }
    };

    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        setTheme(currentTheme);
    }

    themeToggleBtn.addEventListener('click', () => {
        const newTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    });

    const postSuggestions = [
        "What’s a small thing that made you happy today?",
        "Share a photo of your current view.",
        "What's the most interesting thing you've learned this week?",
    ];

    aiSuggestionBtn.addEventListener('click', () => {
        const suggestion = postSuggestions[Math.floor(Math.random() * postSuggestions.length)];
        document.getElementById('post-text').value = suggestion;
    });

    aiImageBtn.addEventListener('click', () => {
        const imageUrlInput = document.getElementById('post-image-url');
        const originalText = aiImageBtn.textContent;
        aiImageBtn.textContent = 'Generating...';
        aiImageBtn.disabled = true;

        setTimeout(() => {
            const randomId = Math.floor(Math.random() * 1000);
            imageUrlInput.value = `https://picsum.photos/seed/${randomId}/800/400`;
            aiImageBtn.textContent = originalText;
            aiImageBtn.disabled = false;
        }, 2000);
    });

    let posts = [];
    let lastVisible;
    let isLoading = false;

    const renderPosts = (postsToRender, append = false) => {
        if (!append) {
            postsContainer.innerHTML = '';
        }

        const skeletons = postsContainer.querySelectorAll('.skeleton-post');
        skeletons.forEach(s => s.remove());

        postsToRender.forEach(post => {
            const postElement = document.createElement('div');
            postElement.classList.add('post');
            const postTimestamp = post.timestamp ? new Date(post.timestamp.toDate()).toLocaleString() : 'Just now';
            postElement.innerHTML = `
                <div class="post-header">
                    <div class="post-author">${post.authorName}</div>
                    <div class="post-timestamp">${postTimestamp}</div>
                </div>
                <div class="post-content">
                    <p>${post.text}</p>
                    ${post.imageUrl ? `<img src="${post.imageUrl}" alt="Post image">` : ''}
                </div>
                <div class="post-actions">
                    <div class="like-container">
                        <span class="like-btn ${post.likes.includes(user.uid) ? 'liked' : ''}" data-id="${post.id}">❤️</span>
                        <span class="like-counter">${post.likes.length}</span>
                    </div>
                    <div class="comment-container">
                        <span class="comment-btn" data-id="${post.id}">💬</span>
                        <span class="comment-counter">${post.commentCount || 0}</span>
                    </div>
                    ${post.author === user.uid ? `
                        <span class="edit-btn" data-id="${post.id}">✏️</span>
                        <span class="delete-btn" data-id="${post.id}">🗑️</span>
                    ` : ''}
                </div>
                <div class="comments-section" id="comments-${post.id}" style="display: none;">
                    <form class="comment-form" data-id="${post.id}">
                        <input type="text" placeholder="Write a comment..." required>
                        <button type="submit">Post</button>
                    </form>
                    <div class="comments-list"></div>
                </div>
            `;
            postsContainer.appendChild(postElement);
        });
    };

    const fetchPosts = async () => {
        if (isLoading) return;
        isLoading = true;
        let query = db.collection('posts')
                      .orderBy('timestamp', 'desc')
                      .limit(10);

        if (lastVisible) {
            query = query.startAfter(lastVisible);
        }

        const snapshot = await query.get();
        lastVisible = snapshot.docs[snapshot.docs.length - 1];
        const newPosts = await Promise.all(snapshot.docs.map(async doc => {
            const post = { id: doc.id, ...doc.data() };
            const commentsSnapshot = await db.collection('posts').doc(doc.id).collection('comments').get();
            post.commentCount = commentsSnapshot.size;
            return post;
        }));
        
        posts = posts.concat(newPosts);
        renderPosts(newPosts, true);
        isLoading = false;
    };

    renderSkeletons(postsContainer);
    fetchPosts();

    window.addEventListener('scroll', () => {
        if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 && !isLoading) {
            fetchPosts();
        }
    });

    createPostForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const postText = document.getElementById('post-text').value;
        const postImageUrl = document.getElementById('post-image-url').value;

        if (postText.trim() === '') {
            alert('Post text cannot be empty.');
            return;
        }

        db.collection('posts').add({
            author: user.uid,
            authorName: user.displayName,
            text: postText,
            imageUrl: postImageUrl,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            likes: []
        }).then(() => {
            createPostForm.reset();
            // Simplified: new post will show on next load or on top if not using infinite scroll
        });
    });

    postsContainer.addEventListener('click', async (e) => {
        const target = e.target;
        const postId = target.closest('.post')?.querySelector('.like-btn, .comment-btn, .edit-btn, .delete-btn')?.dataset.id;
        if (!postId) return;

        if (target.classList.contains('like-btn')) {
            const postRef = db.collection('posts').doc(postId);
            db.runTransaction(transaction => {
                return transaction.get(postRef).then(doc => {
                    if (!doc.exists) throw "Document does not exist!";
                    const newLikes = doc.data().likes.includes(user.uid)
                        ? doc.data().likes.filter(uid => uid !== user.uid)
                        : [...doc.data().likes, user.uid];
                    transaction.update(postRef, { likes: newLikes });

                    const post = posts.find(p => p.id === postId);
                    post.likes = newLikes;
                    const postElement = target.closest('.post');
                    postElement.querySelector('.like-btn').classList.toggle('liked');
                    postElement.querySelector('.like-counter').textContent = newLikes.length;
                });
            });
        }

        if (target.classList.contains('comment-btn')) {
            const commentsSection = document.getElementById(`comments-${postId}`);
            const wasVisible = commentsSection.style.display === 'block';
            commentsSection.style.display = wasVisible ? 'none' : 'block';
            if (!wasVisible) {
                loadComments(postId, user);
            }
        }

        if (target.classList.contains('delete-btn')) {
            if (confirm('Are you sure you want to delete this post?')) {
                db.collection('posts').doc(postId).delete().then(() => {
                    posts = posts.filter(p => p.id !== postId);
                    target.closest('.post').remove();
                });
            }
        }

        if (target.classList.contains('edit-btn')) {
            const post = posts.find(p => p.id === postId);
            const newText = prompt('Edit your post:', post.text);
            if (newText !== null) {
                db.collection('posts').doc(postId).update({ text: newText }).then(() => {
                    post.text = newText;
                    target.closest('.post').querySelector('.post-content p').textContent = newText;
                });
            }
        }
    });

    postsContainer.addEventListener('submit', (e) => {
        if (e.target.classList.contains('comment-form')) {
            e.preventDefault();
            const postId = e.target.dataset.id;
            const input = e.target.querySelector('input');
            const text = input.value;
            if (text.trim() === '') return;

            db.collection('posts').doc(postId).collection('comments').add({
                text: text,
                author: user.uid,
                authorName: user.displayName,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            }).then(() => {
                input.value = '';
            });
        }
    });

    // Note: Search and sort are disabled with infinite scroll for simplicity
    searchBar.disabled = true;
    sortOptions.disabled = true;
    searchBar.placeholder = "Search is disabled with Infinite Scroll";
}

