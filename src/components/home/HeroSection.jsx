import { images } from '../../config/images';
import { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import '../../style/HeroSection.css';

const heroSlides = [
  {
    title: "LVLUP News !",
    subtitle: "LVLUP publie maintenant ses propres articles sur l'actualité gaming !",
    backgroundImage: "https://static3.cegos.fr/content/uploads/2022/03/09150019/Rediger-un-rapport-Mag.jpg",
    link: "/lvlup-news"
  },
  {
    title: "Grand Theft Auto VI est enfin là !",
    subtitle: "Le jeux Rockstar tant attendu (et Game Of The Year) est enfin sorti !",
    backgroundImage: "https://images.selectra.info/selectra.info/news/v2/gta-6-boite-sans-disque-telechargement-complet-v2.webp",
    link: "https://www.rockstargames.com/fr/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available"
  },
  {
    title: "La Nintendo Switch 2 est sortie !",
    subtitle: "La nouvelle console de Nintendo est sortie, et avec elle son nouveau jeu phare : Mario Kart World !",
    backgroundImage: "https://images.nordbayern.de/image/contentid/policy:1.14609480:1741881222/Switch_2.jpg?f=16%3A9&h=816&m=FIT&w=1680&$p$f$h$m$w=7d0f03c",
    link: "https://www.nintendo.com/fr-fr/Jeux/Jeux-Nintendo-Switch-2/Mario-Kart-World-2790000.html?srsltid=AfmBOooTvcSPQb-DJvbOtZbWc4au8UVbdeRAhnOBkqHeIuP_nGhP82mK"
  },
  {
    title: "Explorer les jeux",
    subtitle: "Recherchez toutes les informations à propos de vos jeux préférés !",
    backgroundImage: images.summary,
    link: "/resume"
  },
  {
    title: "Les sorties à venir",
    subtitle: "Ne manquez aucune sortie de jeu vidéo ! Consultez les dernières annonces et les jeux à venir.",
    backgroundImage: images.releases,
    link: "/releases"
  }
];

const MotionLink = motion.create(Link);

const HeroSection = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reducedMotion) return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [paused, reducedMotion]);

  const textVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const buttonVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: { delay: 0.3, duration: 0.6 } }
  };

  return (
    <section className="hero">
      <div
        className="hero-background"
        style={{ backgroundImage: `url(${heroSlides[currentSlide].backgroundImage})` }}
      ></div>

      <div className="hero-content">
        <p className="hero-kicker">LvlUp Eight / Le média gaming</p>
        <motion.h1
          key={`title-${currentSlide}`}
          variants={textVariants}
          initial="hidden"
          animate="visible"
          className="hero-title"
        >
          {heroSlides[currentSlide].title}
        </motion.h1>

        <motion.p
          key={`subtitle-${currentSlide}`}
          variants={textVariants}
          initial="hidden"
          animate="visible"
          className="hero-subtitle"
        >
          {heroSlides[currentSlide].subtitle}
        </motion.p>

        <MotionLink
          to={heroSlides[currentSlide].link}
          className="hero-btn"
          key={`button-${currentSlide}`}
          variants={buttonVariants}
          initial="hidden"
          animate="visible"
        >
          En savoir plus <FiArrowRight />
        </MotionLink>
      </div>

      <div className="slide-indicators">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            className={`slide-indicator ${index === currentSlide ? 'active' : ''}`}
            aria-label={`Afficher la diapositive ${index + 1}`}
            aria-pressed={index === currentSlide}
            onClick={() => setCurrentSlide(index)}
          />
        ))}
        {!reducedMotion && <button className="hero-pause" onClick={() => setPaused(v => !v)}>{paused ? "Reprendre" : "Pause"}</button>}
      </div>
    </section>
  );
};

export default HeroSection;