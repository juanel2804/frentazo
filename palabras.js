// Cada categoría tiene palabras "comun" (las adivina cualquiera) y "dificil" (las que hacen sudar).
const CATEGORIAS = [
  {
    id: 'redes',
    nombre: 'Internet y redes',
    comun: [
      'Selfie', 'Meme', 'Influencer', 'Stalkear', 'Filtro', 'Viral', 'Streamer', 'Podcast',
      'Spoiler', 'Hater', 'Emoji', 'Reels', 'Tendencia', 'Seguidor', 'Historia de Instagram',
      'Dejar en visto', 'Cringe', 'Tiktokero', 'Contraseña', 'Captura de pantalla'
    ],
    dificil: [
      'Shadowban', 'Doomscrolling', 'Clickbait', 'Algoritmo', 'Deepfake', 'Shippear', 'Fanfic',
      'Rizz', 'Brainrot', 'Gatekeep', 'Unboxing', 'Storytime', 'Mejores amigos', 'Hilo de Twitter',
      'Cuenta fantasma', 'Cancelar a alguien', 'Crossover', 'Colaboración', 'Remix', 'Ratio',
      'Rage bait', 'Perfil falso', 'Tráfico orgánico'
    ]
  },
  {
    id: 'musica',
    nombre: 'Música',
    comun: [
      'Reggaetón', 'Corrido tumbado', 'Karaoke', 'Concierto', 'Audífonos', 'Playlist', 'Mariachi',
      'Cumbia', 'Guitarra', 'Batería', 'DJ', 'Festival', 'Micrófono', 'Autotune', 'Tocada',
      'Bad Bunny', 'Peso Pluma', 'Shakira', 'Taylor Swift', 'Karol G', 'Selena Quintanilla'
    ],
    dificil: [
      'Falsete', 'Vibrato', 'Setlist', 'Soundcheck', 'Roadie', 'Playback', 'Mosh pit', 'Stage diving',
      'Disco de platino', 'Tamborazo', 'Sonidero', 'Requinto', 'Trío romántico', 'Bolero',
      'Banda sinaloense', 'Desafinar', 'Acústico', 'Bis', 'Café Tacvba', 'Los Ángeles Azules',
      'Bizarrap', 'Rosalía', 'Juan Gabriel', 'Concierto de despedida', 'Cover', 'Sample'
    ]
  },
  {
    id: 'pelis',
    nombre: 'Series, pelis y anime',
    comun: [
      'Harry Potter', 'Spider-Man', 'Shrek', 'Toy Story', 'Naruto', 'Dragon Ball', 'Stranger Things',
      'El Chavo del 8', 'Coco', 'Titanic', 'Squid Game', 'Breaking Bad', 'Frozen', 'Los Simpson',
      'Pokémon', 'Rápido y Furioso', 'Barbie', 'Avengers', 'Netflix', 'Palomitas'
    ],
    dificil: [
      'Jujutsu Kaisen', 'Attack on Titan', 'Death Note', 'Interestelar', 'Parásitos', 'Black Mirror',
      'Evangelion', 'Hunter x Hunter', 'Cowboy Bebop', 'El laberinto del fauno', 'Roma', 'Amores perros',
      'Whiplash', 'Shutter Island', 'Juego de Tronos', 'Rick y Morty', 'BoJack Horseman',
      'El viaje de Chihiro', 'Origen', 'Fullmetal Alchemist', 'Chainsaw Man', 'Maratón de series',
      'Escena post-créditos', 'Final abierto'
    ]
  },
  {
    id: 'juegos',
    nombre: 'Videojuegos',
    comun: [
      'Minecraft', 'Fortnite', 'FIFA', 'Mario Kart', 'Free Fire', 'GTA', 'Roblox', 'Among Us',
      'Call of Duty', 'Pac-Man', 'Zelda', 'Tetris', 'Candy Crush', 'Valorant', 'League of Legends',
      'Control de Xbox', 'Nintendo Switch', 'PlayStation', 'Speedrun', 'Modo multijugador'
    ],
    dificil: [
      'Dark Souls', 'Elden Ring', 'Hollow Knight', 'Celeste', 'Undertale', 'Stardew Valley', 'Hades',
      'Cyberpunk 2077', 'Counter-Strike', 'Dota', 'Camper', 'Respawn', 'Easter egg', 'Glitch',
      'Gacha', 'Loot box', 'Battle royale', 'Parry', 'Trofeo de platino', 'Rage quit', 'Sandbox',
      'Metroidvania', 'Roguelike', 'Backseat gamer', 'Jefe final', 'Clutch'
    ]
  },
  {
    id: 'mexico',
    nombre: 'Mexicanadas',
    comun: [
      'Tacos al pastor', 'Lucha libre', 'Tianguis', 'Quinceañera', 'Posadas', 'Piñata', 'Día de Muertos',
      'Tamales', 'Chilaquiles', 'Pozole', 'Alebrije', 'Pesero', 'Chamba', 'Michelada', 'Mercado',
      'Cantina', 'Mole poblano', 'Elote con todo', 'Chamoy', 'Aguas frescas'
    ],
    dificil: [
      'Cantinflear', 'Chilpayate', 'Aventón', 'Cruda', 'Ahorita', 'Cotorreo', 'Tardeada', 'Pachanga',
      'Fiado', 'Mañanitas', 'Tlacoyo', 'Huitlacoche', 'Cuetes', 'Vacilar', 'Chismear', 'Rebozo',
      'Papalote', 'Charro', 'Merolico', 'Rosca de Reyes', 'Gelatina de colores',
      'Calaverita', 'Pulque', 'Voladores de Papantla'
    ]
  },
  {
    id: 'famosos',
    nombre: 'Famosos e historia',
    comun: [
      'Lionel Messi', 'Checo Pérez', 'Canelo Álvarez', 'MrBeast', 'Elon Musk', 'Zendaya',
      'Cristiano Ronaldo', 'Luisito Comunica', 'Eminem', 'Tom Holland', 'Frida Kahlo', 'Benito Juárez',
      'Albert Einstein', 'Leonardo da Vinci', 'Steve Jobs'
    ],
    dificil: [
      'Nikola Tesla', 'Marie Curie', 'Cleopatra', 'Napoleón Bonaparte', 'Sor Juana Inés de la Cruz',
      'Emiliano Zapata', 'Cuauhtémoc', 'Hernán Cortés', 'Diego Rivera', 'Octavio Paz',
      'Gabriel García Márquez', 'Ada Lovelace', 'Alan Turing', 'Stephen Hawking', 'Isaac Newton',
      'Sigmund Freud', 'Salvador Dalí', 'Leonora Carrington', 'Mario Molina', 'Guillermo González Camarena'
    ]
  },
  {
    id: 'ciencia',
    nombre: 'Ciencia y tecnología',
    comun: [
      'Agujero negro', 'Vacuna', 'Volcán', 'Eclipse', 'Sistema solar', 'ADN', 'Dinosaurio',
      'Inteligencia artificial', 'Robot', 'Wi-Fi', 'Cohete', 'Meteorito', 'Microscopio', 'Imán',
      'Terremoto', 'Arcoíris', 'Satélite', 'Realidad virtual', 'Big Bang', 'Impresora 3D'
    ],
    dificil: [
      'Entropía', 'Paradoja', 'Efecto mariposa', 'Gato de Schrödinger', 'Blockchain', 'Criptomoneda',
      'Déjà vu', 'Placebo', 'Singularidad', 'Fotosíntesis', 'Mitocondria', 'Efecto invernadero',
      'Teoría de la relatividad', 'Phishing', 'Ley de Murphy', 'Navaja de Ockham',
      'Dilema del prisionero', 'Sesgo de confirmación', 'Efecto Dunning-Kruger', 'Computación cuántica',
      'Materia oscura', 'Ciberseguridad'
    ]
  },
  {
    id: 'vida',
    nombre: 'Vida de joven',
    comun: [
      'Examen sorpresa', 'Tarea de última hora', 'Primera cita', 'Servicio social', 'Cafetería',
      'Trabajo en equipo', 'Exposición', 'Antro', 'Pasar lista', 'Desvelo', 'Reprobar', 'Mochila',
      'Fiesta de cumpleaños', 'Quedarse sin batería', 'Ligar', 'Receso', 'Examen final'
    ],
    dificil: [
      'Red flag', 'Situationship', 'Love bombing', 'Gaslighting', 'Friendzone', 'Crush', 'Procrastinar',
      'Plantón', 'Doble mensaje', 'Burnout', 'Ansiedad social', 'Síndrome del impostor', 'Breadcrumbing',
      'Estar en la quiebra', 'Ghostear', 'Soltero por convicción', 'Mudarse a otra ciudad',
      'Primer sueldo', 'Quedar bien con todos'
    ]
  }
];
