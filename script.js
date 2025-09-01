// Music Player Class
class MusicPlayer {
    constructor() {
        this.audioPlayer = document.getElementById('audioPlayer');
        this.songs = [];
        this.currentSongIndex = 0;
        this.isPlaying = false;
        this.currentTime = 0;
        this.duration = 0;
        this.volume = 0.5;
        
        // Initialize data
        this.initializeSongs();
        this.initializeEventListeners();
        this.loadFavorites();
        this.loadRecentlyPlayed();
        
        // Set initial volume
        this.audioPlayer.volume = this.volume;
        document.getElementById('volumeSlider').value = this.volume * 100;
    }

    // Initialize song data (replace with your local audio files)
    initializeSongs() {
        this.songs = [
            {
                id: 1,
                title: "Blinding Lights",
                artist: "The Weeknd",
                filePath: "assets/audio/blinding-lights.mp3",
                albumArt: "assets/images/blinding-lights.jpg",
                duration: "3:20"
            },
            {
                id: 2,
                title: "Shape of You",
                artist: "Ed Sheeran",
                filePath: "assets/audio/shape-of-you.mp3",
                albumArt: "assets/images/shape-of-you.jpg",
                duration: "3:53"
            },
            {
                id: 3,
                title: "Watermelon Sugar",
                artist: "Harry Styles",
                filePath: "assets/audio/watermelon-sugar.mp3",
                albumArt: "assets/images/watermelon-sugar.jpg",
                duration: "2:54"
            },
            {
                id: 4,
                title: "Levitating",
                artist: "Dua Lipa",
                filePath: "assets/audio/levitating.mp3",
                albumArt: "assets/images/levitating.jpg",
                duration: "3:23"
            },
            {
                id: 5,
                title: "Good 4 U",
                artist: "Olivia Rodrigo",
                filePath: "assets/audio/good-4-u.mp3",
                albumArt: "assets/images/good-4-u.jpg",
                duration: "2:58"
            }
            
        ];
        
        this.renderSongList();
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const section = e.currentTarget.dataset.section;
                this.showSection(section);
            });
        });

        // Player controls
        document.getElementById('playPauseBtn').addEventListener('click', () => this.togglePlayPause());
        document.getElementById('prevBtn').addEventListener('click', () => this.previousSong());
        document.getElementById('nextBtn').addEventListener('click', () => this.nextSong());

        // Progress slider
        document.getElementById('progressSlider').addEventListener('input', (e) => {
            const percentage = e.target.value;
            this.audioPlayer.currentTime = (percentage / 100) * this.audioPlayer.duration;
        });

        // Volume slider
        document.getElementById('volumeSlider').addEventListener('input', (e) => {
            this.volume = e.target.value / 100;
            this.audioPlayer.volume = this.volume;
            this.updateVolumeIcon();
        });

        // Audio events
        this.audioPlayer.addEventListener('timeupdate', () => this.updateProgress());
        this.audioPlayer.addEventListener('loadedmetadata', () => this.updateDuration());
        this.audioPlayer.addEventListener('ended', () => this.nextSong());

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchSongs(e.target.value);
        });

        // Voice search
        document.getElementById('voiceSearchBtn').addEventListener('click', () => this.startVoiceSearch());
    }

    // Show different sections
    showSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.content-section').forEach(section => section.classList.remove('active'));
        document.getElementById(sectionName).classList.add('active');

        // Render section-specific content
        switch(sectionName) {
            case 'playlist':
                this.renderSongList();
                break;
            case 'favorites':
                this.renderFavorites();
                break;
            case 'recent':
                this.renderRecentlyPlayed();
                break;
        }
    }

    // Render song list
    renderSongList(songs = this.songs) {
        const songList = document.getElementById('songList');
        songList.innerHTML = '';

        songs.forEach((song, index) => {
            const songItem = this.createSongItem(song, index);
            songList.appendChild(songItem);
        });
    }

    // Create song item element
    createSongItem(song, index) {
        const songItem = document.createElement('div');
        songItem.className = 'song-item';
        songItem.innerHTML = `
            <div class="song-cover">
                <img src="${song.albumArt}" alt="${song.title}" onerror="this.src='assets/images/default.jpg'">
            </div>
            <div class="song-details">
                <div class="song-title">${song.title}</div>
                <div class="song-artist">${song.artist}</div>
            </div>
            <div class="song-actions">
                <button class="favorite-btn ${this.isFavorite(song.id) ? 'active' : ''}" onclick="player.toggleFavorite(${song.id})">
                    <i class="fas fa-heart"></i>
                </button>
            </div>
        `;

        songItem.addEventListener('click', (e) => {
            if (!e.target.closest('.favorite-btn')) {
                this.playSong(index);
            }
        });

        return songItem;
    }

    // Play song
    playSong(index) {
        this.currentSongIndex = index;
        const song = this.songs[index];
        
        this.audioPlayer.src = song.filePath;
        this.audioPlayer.load();
        
        this.updatePlayerInfo(song);
        this.updateNowPlaying(song);
        this.addToRecentlyPlayed(song);
        
        // Update active song in list
        document.querySelectorAll('.song-item').forEach(item => item.classList.remove('active'));
        const songItems = document.querySelectorAll('.song-item');
        if (songItems[index]) {
            songItems[index].classList.add('active');
        }
        
        this.audioPlayer.play().then(() => {
            this.isPlaying = true;
            this.updatePlayPauseButton();
        }).catch(error => {
            console.error('Error playing audio:', error);
        });
    }

    // Toggle play/pause
    togglePlayPause() {
        if (this.isPlaying) {
            this.audioPlayer.pause();
            this.isPlaying = false;
        } else {
            this.audioPlayer.play().then(() => {
                this.isPlaying = true;
            }).catch(error => {
                console.error('Error playing audio:', error);
            });
        }
        this.updatePlayPauseButton();
    }

    // Previous song
    previousSong() {
        this.currentSongIndex = (this.currentSongIndex - 1 + this.songs.length) % this.songs.length;
        this.playSong(this.currentSongIndex);
    }

    // Next song
    nextSong() {
        this.currentSongIndex = (this.currentSongIndex + 1) % this.songs.length;
        this.playSong(this.currentSongIndex);
    }

    // Update player info
    updatePlayerInfo(song) {
        document.getElementById('playerTitle').textContent = song.title;
        document.getElementById('playerArtist').textContent = song.artist;
        document.getElementById('playerAlbumArt').src = song.albumArt;
    }

    // Update now playing section
    updateNowPlaying(song) {
        document.getElementById('currentSongTitle').textContent = song.title;
        document.getElementById('currentArtist').textContent = song.artist;
        document.getElementById('currentAlbumArt').src = song.albumArt;
    }

    // Update play/pause button
    updatePlayPauseButton() {
        const playPauseBtn = document.getElementById('playPauseBtn');
        const icon = playPauseBtn.querySelector('i');
        
        if (this.isPlaying) {
            icon.className = 'fas fa-pause';
        } else {
            icon.className = 'fas fa-play';
        }
    }

    // Update progress bar
    updateProgress() {
        if (this.audioPlayer.duration) {
            const progress = (this.audioPlayer.currentTime / this.audioPlayer.duration) * 100;
            document.getElementById('progress').style.width = progress + '%';
            document.getElementById('progressSlider').value = progress;
            
            // Update time displays
            document.getElementById('currentTime').textContent = this.formatTime(this.audioPlayer.currentTime);
        }
    }

    // Update duration
    updateDuration() {
        if (this.audioPlayer.duration) {
            document.getElementById('totalTime').textContent = this.formatTime(this.audioPlayer.duration);
        }
    }

    // Format time
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    // Update volume icon
    updateVolumeIcon() {
        const volumeIcon = document.getElementById('volumeIcon');
        
        if (this.volume === 0) {
            volumeIcon.className = 'fas fa-volume-mute';
        } else if (this.volume < 0.5) {
            volumeIcon.className = 'fas fa-volume-down';
        } else {
            volumeIcon.className = 'fas fa-volume-up';
        }
    }

    // Search songs
    searchSongs(query) {
        if (!query.trim()) {
            this.renderSongList();
            return;
        }

        const filteredSongs = this.songs.filter(song => 
            song.title.toLowerCase().includes(query.toLowerCase()) ||
            song.artist.toLowerCase().includes(query.toLowerCase())
        );

        this.renderSongList(filteredSongs);
    }

    // Voice search
    startVoiceSearch() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert('Voice search is not supported in your browser');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        const voiceBtn = document.getElementById('voiceSearchBtn');
        voiceBtn.classList.add('listening');

        recognition.onstart = () => {
            console.log('Voice search started');
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            document.getElementById('searchInput').value = transcript;
            this.searchSongs(transcript);
        };

        recognition.onerror = (event) => {
            console.error('Voice search error:', event.error);
        };

        recognition.onend = () => {
            voiceBtn.classList.remove('listening');
        };

        recognition.start();
    }

    // Favorites functionality
    toggleFavorite(songId) {
        let favorites = this.getFavorites();
        const index = favorites.indexOf(songId);
        
        if (index > -1) {
            favorites.splice(index, 1);
        } else {
            favorites.push(songId);
        }
        
        localStorage.setItem('musicPlayerFavorites', JSON.stringify(favorites));
        this.updateFavoriteButtons();
    }

    isFavorite(songId) {
        const favorites = this.getFavorites();
        return favorites.includes(songId);
    }

    getFavorites() {
        const favorites = localStorage.getItem('musicPlayerFavorites');
        return favorites ? JSON.parse(favorites) : [];
    }

    loadFavorites() {
        this.updateFavoriteButtons();
    }

    updateFavoriteButtons() {
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            const songId = parseInt(btn.getAttribute('onclick').match(/\d+/)[0]);
            if (this.isFavorite(songId)) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    renderFavorites() {
        const favoritesList = document.getElementById('favoritesList');
        const favorites = this.getFavorites();
        const favoriteSongs = this.songs.filter(song => favorites.includes(song.id));
        
        favoritesList.innerHTML = '';
        
        if (favoriteSongs.length === 0) {
            favoritesList.innerHTML = '<p style="text-align: center; opacity: 0.7; padding: 20px;">No favorite songs yet. Add some by clicking the heart icon!</p>';
            return;
        }

        favoriteSongs.forEach(song => {
            const index = this.songs.findIndex(s => s.id === song.id);
            const songItem = this.createSongItem(song, index);
            favoritesList.appendChild(songItem);
        });
    }

    // Recently played functionality
    addToRecentlyPlayed(song) {
        let recentlyPlayed = this.getRecentlyPlayed();
        
        // Remove if already exists
        recentlyPlayed = recentlyPlayed.filter(item => item.id !== song.id);
        
        // Add to beginning
        recentlyPlayed.unshift({
            ...song,
            playedAt: new Date().toISOString()
        });
        
        // Keep only last 20 songs
        recentlyPlayed = recentlyPlayed.slice(0, 20);
        
        localStorage.setItem('musicPlayerRecentlyPlayed', JSON.stringify(recentlyPlayed));
    }

    getRecentlyPlayed() {
        const recentlyPlayed = localStorage.getItem('musicPlayerRecentlyPlayed');
        return recentlyPlayed ? JSON.parse(recentlyPlayed) : [];
    }

    loadRecentlyPlayed() {
        // Initial load handled by renderRecentlyPlayed when section is shown
    }

    renderRecentlyPlayed() {
        const recentList = document.getElementById('recentList');
        const recentlyPlayed = this.getRecentlyPlayed();
        
        recentList.innerHTML = '';
        
        if (recentlyPlayed.length === 0) {
            recentList.innerHTML = '<p style="text-align: center; opacity: 0.7; padding: 20px;">No recently played songs yet. Start listening to build your history!</p>';
            return;
        }

        recentlyPlayed.forEach(song => {
            const index = this.songs.findIndex(s => s.id === song.id);
            if (index !== -1) {
                const songItem = this.createSongItem(song, index);
                recentList.appendChild(songItem);
            }
        });
    }
}

// Initialize the music player when the page loads
let player;

document.addEventListener('DOMContentLoaded', () => {
    player = new MusicPlayer();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        switch(e.code) {
            case 'Space':
                if (e.target.tagName !== 'INPUT') {
                    e.preventDefault();
                    player.togglePlayPause();
                }
                break;
            case 'ArrowLeft':
                if (e.target.tagName !== 'INPUT') {
                    e.preventDefault();
                    player.previousSong();
                }
                break;
            case 'ArrowRight':
                if (e.target.tagName !== 'INPUT') {
                    e.preventDefault();
                    player.nextSong();
                }
                break;
        }
    });
});

// Export for global access
window.player = player;