import { Loader } from "./loader"

export class Movie {

    name: string = "movie";

    static readonly STATE_UNPLAYABLE =  0;
	static readonly STATE_READY      =  1;
    static readonly STATE_PLAYING    =  2;
	static readonly STATE_PAUSED     =  3;
	static readonly STATE_ENDED      =  4;

	private _moviesToLoad: number = 0;
	private _loadedMovies: Array<MovieClip> = [];
	private _loadingMovieUrls: Array<string> = [];
	private _gestureMovies: Array<MovieClip> = [];

    movies: { [name: string]: MovieClip }  = { };

	waitForGesture(clip: MovieClip) {
		if (!clip) return;
		if (this._gestureMovies.indexOf(clip) < 0) this._gestureMovies.push(clip);
	}

	cancelGesture(clip: MovieClip) {
		let index = this._gestureMovies.indexOf(clip);
		if (index >= 0) this._gestureMovies.splice(index, 1);
	}

	unlock() {
		let clips = this._gestureMovies.splice(0);
		for (let clip of clips) clip.continueAfterGesture();
		for (let name in this.movies) {
			let clip = this.movies[name];
			if (clip && clip.isPlaying() && clip.video && clip.video.paused) clip.continueAfterGesture();
		}
	}

	getNameFromUrl(url: string): string {
		let name = "";
		let startPos = url.lastIndexOf("/"), endPos = url.lastIndexOf(".");
		if (endPos > startPos && endPos > 0) {
			if (startPos < 0) startPos = -1;
			name = url.substring(startPos+1, endPos);
		} else if (startPos >= 0) {
			startPos = url.lastIndexOf("=");
			if (startPos > 0) name = url.substring(startPos+1).trim();
		}
		return name;
	}

	loadMovies(urls: Array<string>, callback: (objs: Array<MovieClip>)=>void, progress?: (current: number, total: number)=>void) {
		if (urls && urls.length > 0) {
            this._loadedMovies = [];
			this._loadingMovieUrls = [];
			this._loadingMovieUrls.push(...urls);
			this._moviesToLoad = this._loadingMovieUrls.length;
			this.loadMoviesOneByOne(callback, progress);
        } else {
			callback([]);
		}
	}

	private loadMoviesOneByOne(callback: (loaded: Array<MovieClip>)=>void, progress?: (current: number, total: number)=>void) {
		if (this._loadingMovieUrls.length <= 0) {
            let list = [];
			list.push(...this._loadedMovies);
            this._loadedMovies = [];
            callback(list);
        } else {
            let url = this._loadingMovieUrls.shift();
            this.loadMovie(url, (obj) => {
				if (progress) progress(this._moviesToLoad - this._loadingMovieUrls.length, this._moviesToLoad);
                if (obj) this._loadedMovies.push(obj);
                this.loadMoviesOneByOne(callback, progress);
            });
        }
	}

    loadMovie(url: string, callback: (obj: MovieClip)=>void) {
		let movieName = this.getNameFromUrl(url);
		if (movieName.length <= 0) {
			callback(null);
            return;
		}
        let movie = this.movies[movieName];
        if (movie) {
            callback(movie);
            return;
        }
        Loader.loadBuffer(url, (buffer) => {
            if (this.movies[movieName]) return; // not support multiple reqests to load same thing, so just do nothing ...
            if (buffer) {
                let newMovie = new MovieClip();
                newMovie.setOwner(this);
                newMovie.loadBuffer(buffer, () => {
                    if (newMovie.isReady()) {
                        this.movies[movieName] = newMovie;
                        callback(newMovie);
                        return;
                    }
                    callback(null);
                });
            } else callback(null);
        });
    }

}

export class MovieClip {

    private _state: number = 0;
    private _volume: number = 1;

	private _onComplete: ()=>void = null;

	private _video: HTMLVideoElement = null;
	private _objectUrl: string = null;
	private _source: PIXI.VideoSource = null;
	private _texture: PIXI.Texture = null;
	private _waitingForGesture: boolean = false;
	private _owner: Movie = null;

	setOwner(owner: Movie) {
		this._owner = owner;
	}

    constructor() {
        this._state = Movie.STATE_UNPLAYABLE;
    }

    get texture(): PIXI.Texture {
        return this._texture;
    }

    get video(): HTMLVideoElement {
        return this._video;
    }

    isReady(): boolean {
		return this._state == Movie.STATE_READY;
	}

	isCompleted(): boolean {
		return this._state == Movie.STATE_ENDED;
	}

	isPlaying(): boolean {
		return this._state == Movie.STATE_PLAYING;
	}

	isPaused(): boolean {
		return this._state == Movie.STATE_PAUSED;
	}

	isWaitingForGesture(): boolean {
		return this._waitingForGesture;
	}

	resume() {
		if (this._state == Movie.STATE_PAUSED) this.play(this._onComplete);
	}

    get volume() {
        return this._volume;
    }

	set volume(value: number) {
		let volumeValue = value < 0 ? 0 : (value > 1 ? 1 : value);
		if (this._volume == volumeValue) return;
		if (this._video) this._video.volume = volumeValue;
		this._volume = volumeValue;
	}

    loadBuffer(buffer: ArrayBuffer, callback: ()=>void) {
		if (buffer == undefined || buffer == null || buffer.byteLength <= 0) {
			if (callback) callback();
			return;
		}
		this.releaseMedia();
		this._objectUrl = URL.createObjectURL(new Blob([buffer], { type: "video/mp4" }));
		let video = document.createElement("video");
		video.playsInline = true;
		video.preload = "auto";
		video.volume = this._volume;
		video.src = this._objectUrl;
		video.style.display = "none";
		document.body.appendChild(video);
		this._video = video;
		this._source = new PIXI.VideoSource({
			resource: video,
			autoPlay: false,
			autoLoad: false,
			muted: false,
			loop: false,
			playsinline: true,
			crossorigin: false,
			preload: true
		});
		this._source.load().then(() => {
			if (this._source && this._source.isValid) {
				this._texture = new PIXI.Texture({ source: this._source });
				this._state = Movie.STATE_READY;
				this.bindEnded();
			}
			if (callback) callback();
		}).catch(() => {
			console.error("Failed to load video data");
			this.releaseMedia();
			if (callback) callback();
		});
    }

	private bindEnded() {
		if (this._video == undefined || this._video == null) return;
		this._video.onended = () => {
			if (this._state == Movie.STATE_PLAYING) {
				this._state = Movie.STATE_ENDED;
				let callback = this._onComplete;
				this._onComplete = null;
				if (callback) callback();
			}
		};
	}

	private clearGestureWait() {
		this._waitingForGesture = false;
		if (this._owner) this._owner.cancelGesture(this);
	}

	private startPlayback() {
		if (this._video == undefined || this._video == null) return;
		let playing = this._video.play();
		if (playing && playing.then) {
			playing.then(() => {
				if (this._state == Movie.STATE_PLAYING) this.clearGestureWait();
			});
		}
		if (playing && playing.catch) {
			playing.catch((err) => {
				if (this._state != Movie.STATE_PLAYING) return;
				if (err && err.name == "NotAllowedError") {
					this._waitingForGesture = true;
					if (this._owner) this._owner.waitForGesture(this);
					return;
				}
				console.error("Failed to play video");
				console.error(err);
			});
		}
	}

	continueAfterGesture() {
		if (this._state != Movie.STATE_PLAYING || this._video == undefined || this._video == null) {
			this.clearGestureWait();
			return;
		}
		this.startPlayback();
	}

    play(callback?: ()=>void) {
		if (this._video == undefined || this._video == null) return;
		if (this._state == Movie.STATE_UNPLAYABLE || this._state == Movie.STATE_PLAYING) return;
		else if (this._state == Movie.STATE_READY || this._state == Movie.STATE_PAUSED || this._state == Movie.STATE_ENDED) {
			if (callback) this._onComplete = callback;
			else if (this._state != Movie.STATE_PAUSED) this._onComplete = null;
			if (this._state != Movie.STATE_PAUSED) this._video.currentTime = 0;
			this._state = Movie.STATE_PLAYING;
			this.startPlayback();
		}
	}

	stop() {
		if (this._state == Movie.STATE_UNPLAYABLE) return;
		this._onComplete = null;
		this.clearGestureWait();
		if (this._video) {
            this._video.pause();
			this._video.currentTime = 0;
            this._state = Movie.STATE_READY;
        }
	}

	pause() {
		if (this._state != Movie.STATE_PLAYING) return;
		this.clearGestureWait();
		if (this._video) {
            this._video.pause();
		    this._state = Movie.STATE_PAUSED;
        }
	}

	reset() {
		if (this._state == Movie.STATE_ENDED) {
			if (this._video) this._video.currentTime = 0;
			this._state = Movie.STATE_READY;
		} else this.stop();
	}

	dispose() {
		this.stop();
		this._state = Movie.STATE_UNPLAYABLE;
		if (this._texture) {
			this._texture.destroy(false);
			this._texture = null;
		}
		this.releaseMedia();
	}

	private releaseMedia() {
		this._onComplete = null;
		if (this._video) this._video.onended = null;
		if (this._source) {
			this._source.destroy(); // also pauses the video and clears its src
			this._source = null;
		}
		if (this._video) {
			if (this._video.parentNode) this._video.parentNode.removeChild(this._video);
			this._video = null;
		}
		if (this._objectUrl) {
			URL.revokeObjectURL(this._objectUrl);
			this._objectUrl = null;
		}
	}

}
