"use client";

import { useEffect, useRef, useState } from "react";

const COLORS = ["#ff7a72", "#ffd76a", "#66cbbd", "#4c8fe8", "#ffffff"];
const CONFETTI_COLORS = [...COLORS];
const BALLOON_COLORS = ["#ff6b6b", "#4ecdc4", "#ffd166", "#06d6a0", "#ff8e8e", "#118ab2", "#ef476f"];

export default function Home() {
  const [fireworks, setFireworks] = useState([]);
  const [confetti, setConfetti] = useState([]);
  const [balloons, setBalloons] = useState([]);
  const [name, setName] = useState("");
  const [messageName, setMessageName] = useState("");
  const [lightTheme, setLightTheme] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [clock, setClock] = useState("00:00:00");
  const [currentDate, setCurrentDate] = useState("Date actuelle");
  const [timezone, setTimezone] = useState("Fuseau horaire");
  const [countdown, setCountdown] = useState({ days: "00", hours: "00", minutes: "00", seconds: "00" });
  const [countdownFinished, setCountdownFinished] = useState(false);
  const [displayYear, setDisplayYear] = useState(2026);
  const [celebrationYear, setCelebrationYear] = useState(2027);
  const audioContextRef = useRef(null);
  const musicTimerRef = useRef(null);
  const noteIndexRef = useRef(0);

  const addFireworks = (count = 1) => {
    const items = Array.from({ length: count }, (_, index) => ({
      id: `${Date.now()}-${index}-${Math.random()}`,
      x: Math.random() * 100,
      y: Math.random() * 100,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      duration: 0.5 + Math.random(),
    }));
    setFireworks((current) => [...current, ...items]);
  };

  const addConfetti = (count = 1) => {
    const items = Array.from({ length: count }, (_, index) => ({
      id: `${Date.now()}-${index}-${Math.random()}`,
      x: Math.random() * 100,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      size: 5 + Math.random() * 15,
      round: Math.random() > 0.5,
      duration: 3 + Math.random() * 4,
      delay: Math.random() * 5,
    }));
    setConfetti((current) => [...current, ...items]);
  };

  const addBalloons = (count = 1) => {
    const items = Array.from({ length: count }, (_, index) => {
      const size = 40 + Math.random() * 50;
      return {
        id: `${Date.now()}-${index}-${Math.random()}`,
        x: Math.random() * 100,
        color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
        width: size,
        height: size * 1.3,
        delay: Math.random() * 5,
        duration: 10 + Math.random() * 10,
      };
    });
    setBalloons((current) => [...current, ...items]);
  };

  useEffect(() => {
    addFireworks(8);
    addConfetti(28);
    addBalloons(5);

    for (let i = 1; i < 15; i += 1) {
      window.setTimeout(() => addFireworks(1), i * 300);
    }

    const updateCountdown = () => {
      const now = new Date();
      const currentYear = now.getFullYear();
      const isJanuaryFirst = now.getMonth() === 0 && now.getDate() === 1;
      const targetYear = isJanuaryFirst ? currentYear : currentYear + 1;
      const targetDate = new Date(targetYear, 0, 1, 0, 0, 0);
      const timeDiff = targetDate.getTime() - now.getTime();

      setCelebrationYear(targetYear);

      if (timeDiff <= 0) {
        setCountdownFinished((finished) => {
          if (!finished) {
            addFireworks(25);
            addConfetti(60);
            addBalloons(12);
          }
          return true;
        });
        setDisplayYear(targetYear);
        return;
      }

      setCountdownFinished(false);
      setDisplayYear(currentYear);
      setCountdown({
        days: String(Math.floor(timeDiff / 86400000)).padStart(2, "0"),
        hours: String(Math.floor((timeDiff % 86400000) / 3600000)).padStart(2, "0"),
        minutes: String(Math.floor((timeDiff % 3600000) / 60000)).padStart(2, "0"),
        seconds: String(Math.floor((timeDiff % 60000) / 1000)).padStart(2, "0"),
      });
    };

    const updateClock = () => {
      const now = new Date();
      setClock([now.getHours(), now.getMinutes(), now.getSeconds()].map((value) => String(value).padStart(2, "0")).join(":"));
      setCurrentDate(now.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }));
      setTimezone(`Fuseau : ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
    };

    updateCountdown();
    updateClock();
    const countdownTimer = window.setInterval(updateCountdown, 1000);
    const clockTimer = window.setInterval(updateClock, 1000);
    const fireworkTimer = window.setInterval(() => {
      if (Math.random() > 0.75) addFireworks();
    }, 1000);
    const confettiTimer = window.setInterval(() => {
      if (Math.random() > 0.8) addConfetti();
    }, 700);

    return () => {
      window.clearInterval(countdownTimer);
      window.clearInterval(clockTimer);
      window.clearInterval(fireworkTimer);
      window.clearInterval(confettiTimer);
    };
  }, []);

  useEffect(() => {
    const fireworkTimer = window.setInterval(() => {
      setFireworks((current) => current.slice(-40));
    }, 2000);
    const confettiTimer = window.setInterval(() => {
      setConfetti((current) => current.slice(-70));
    }, 3000);
    const balloonTimer = window.setInterval(() => {
      setBalloons((current) => current.slice(-20));
    }, 5000);

    return () => {
      window.clearInterval(fireworkTimer);
      window.clearInterval(confettiTimer);
      window.clearInterval(balloonTimer);
    };
  }, []);

  const playNote = (frequency) => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    const context = audioContextRef.current || new AudioContextClass();
    audioContextRef.current = context;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = "sine";
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.35);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.35);
  };

  const toggleMusic = () => {
    if (musicPlaying) {
      window.clearInterval(musicTimerRef.current);
      musicTimerRef.current = null;
      setMusicPlaying(false);
      return;
    }

    const notes = [261.63, 329.63, 392, 523.25];
    playNote(notes[noteIndexRef.current]);
    musicTimerRef.current = window.setInterval(() => {
      noteIndexRef.current = (noteIndexRef.current + 1) % notes.length;
      playNote(notes[noteIndexRef.current]);
    }, 500);
    setMusicPlaying(true);
  };

  const sharePage = async () => {
    const shareData = {
      title: `Heureuse Année ${celebrationYear}`,
      text: "Mes meilleurs vœux pour la nouvelle année !",
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        setShareStatus("");
      } catch (error) {
        if (!(error instanceof DOMException)) throw error;
        if (error.name !== "AbortError") {
          setShareStatus("Le partage n’a pas abouti. Réessayez.");
        }
      }
      return;
    }

    if (!navigator.clipboard?.writeText) {
      setShareStatus("Le partage n’est pas disponible dans ce navigateur.");
      return;
    }

    try {
      await navigator.clipboard.writeText(shareData.url);
      setShareStatus("Lien copié. Vous pouvez le partager !");
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      setShareStatus("Impossible de copier le lien dans ce navigateur.");
    }
  };

  const shareOn = (platform) => {
    if (platform === "instagram") {
      void sharePage();
      return;
    }

    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`Heureuse année ${celebrationYear} ! Mes meilleurs vœux.`);
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
    };

    window.open(shareUrls[platform], "_blank", "noopener,noreferrer");
  };

  return (
    <main className={lightTheme ? "light-theme" : ""}>
      <div className="fireworks-container" aria-hidden="true">
        {fireworks.map((item) => (
          <span
            key={item.id}
            className="firework"
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              backgroundColor: item.color,
              boxShadow: `0 0 10px 2px ${item.color}`,
              animationDuration: `${item.duration}s`,
            }}
          />
        ))}
      </div>

      <div id="balloons" aria-hidden="true">
        {balloons.map((item) => (
          <span
            key={item.id}
            className="balloon"
            style={{
              left: `${item.x}%`,
              backgroundColor: item.color,
              width: `${item.width}px`,
              height: `${item.height}px`,
              animationDelay: `${item.delay}s`,
              animationDuration: `${item.duration}s`,
            }}
          />
        ))}
      </div>

      {confetti.map((item) => (
        <span
          key={item.id}
          aria-hidden="true"
          className="confetti"
          style={{
            left: `${item.x}%`,
            backgroundColor: item.color,
            width: `${item.size}px`,
            height: `${item.size}px`,
            borderRadius: item.round ? "50%" : "0",
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
          }}
        />
      ))}

      <div className="container">
        <h1>
          {String(displayYear).split("").map((digit, index) => (
            <span className="year-number" key={index}>{digit}</span>
          ))}
        </h1>

        <div className="message">
          <i className="fas fa-star"></i>{" "}
          <span>
            {countdownFinished ? "Bonne année" : "Heureuse Année"} {celebrationYear}
            {messageName ? `, ${messageName}` : ""} !
          </span>{" "}
          <i className="fas fa-star"></i>
        </div>

        <div className="digital-clock" id="digitalClock">
          {clock}
          <span className="clock-label">HEURE ACTUELLE</span>
          <span className="current-date" id="currentDate">{currentDate}</span>
          <span className="timezone" id="timezone">{timezone}</span>
        </div>

        {countdownFinished ? (
          <div className="countdown">
            <div className="finished">🎉 BONNE ANNÉE {celebrationYear} ! 🎉</div>
          </div>
        ) : (
          <div className="countdown" id="countdown">
            {[
              ["Jours", countdown.days],
              ["Heures", countdown.hours],
              ["Minutes", countdown.minutes],
              ["Secondes", countdown.seconds],
            ].map(([label, value]) => (
              <div key={label}>
                <span className="countdown-number">{value}</span>
                <span className="countdown-label">{label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="social-icons">
          {[
            ["facebook", "fa-facebook"],
            ["twitter", "fa-twitter"],
            ["instagram", "fa-instagram"],
            ["whatsapp", "fa-whatsapp"],
          ].map(([platform, icon]) => (
            <button
              key={platform}
              type="button"
              aria-label={`Partager sur ${platform}`}
              title={`Partager sur ${platform}`}
              onClick={() => shareOn(platform)}
            >
              <i className={`fab ${icon}`} aria-hidden="true"></i>
            </button>
          ))}
        </div>
        {shareStatus && <p className="share-status" role="status">{shareStatus}</p>}

        <div className="controls">
          <button type="button" onClick={() => addFireworks(20)}>
            <i className="fas fa-fire"></i> Plus de feux d&apos;artifice
          </button>
          <button type="button" onClick={() => addBalloons(15)}>
            <i className="fas fa-birthday-cake"></i> Lâcher des ballons
          </button>
        </div>

        <div className="personal-message">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            type="text"
            maxLength={30}
            placeholder="Ton prénom"
          />
          <button type="button" onClick={() => setMessageName(name.trim())}>
            <i className="fas fa-pen"></i> Personnaliser
          </button>
        </div>

        <div className="extra-controls">
          <button
            type="button"
            aria-pressed={lightTheme}
            onClick={() => setLightTheme((current) => !current)}
          >
            <i className={lightTheme ? "fas fa-moon" : "fas fa-sun"}></i>{" "}
            {lightTheme ? "Thème sombre" : "Thème clair"}
          </button>
          <button type="button" aria-pressed={musicPlaying} onClick={toggleMusic}>
            <i className={musicPlaying ? "fas fa-volume-mute" : "fas fa-music"}></i>{" "}
            {musicPlaying ? "Couper la musique" : "Activer la musique"}
          </button>
          <button type="button" onClick={sharePage}>
            <i className="fas fa-share-alt"></i> Partager
          </button>
        </div>

        <div className="signature">
          <i className="fas fa-signature" aria-hidden="true"></i>{" "}
          Créé avec <span className="heart" aria-label="amour">❤️</span> par Bidene
        </div>
      </div>
    </main>
  );
}
