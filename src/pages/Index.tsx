import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Play, Pause, Clock, Calendar, Rss, Bell, BellOff, Image as ImageIcon, Volume2, SkipBack, SkipForward } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Componente de animação em ondas
const WaveAnimation: React.FC<{
  isPlaying: boolean;
  size?: 'sm' | 'md' | 'lg';
}> = ({
  isPlaying,
  size = 'md'
}) => {
    const waveCount = size === 'sm' ? 3 : size === 'md' ? 5 : 7;
    const waveHeight = size === 'sm' ? 'h-3' : size === 'md' ? 'h-6' : 'h-8';
    const waveWidth = size === 'sm' ? 'w-0.5' : size === 'md' ? 'w-1' : 'w-1.5';
    return <div className="flex items-center justify-center space-x-1">
      {Array.from({
        length: waveCount
      }).map((_, index) => <div key={index} className={`${waveWidth} bg-white rounded-full transition-all duration-300 ${isPlaying ? waveHeight : 'h-1'}`} style={{
        animation: isPlaying ? `wave 1.5s ease-in-out infinite ${index * 0.1}s` : 'none'
      }} />)}
    </div>;
  };

// Componente para imagem com fallback e animações
const EpisodeImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  isPlaying?: boolean;
}> = ({
  src,
  alt,
  className = '',
  isPlaying = false
}) => {
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);
    const handleImageError = () => {
      setImageError(true);
      setImageLoading(false);
    };
    const handleImageLoad = () => {
      setImageLoading(false);
    };
    if (imageError) {
      return <div className={`bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center ${className}`}>
        <ImageIcon className="w-8 h-8 text-purple-400" />
      </div>;
    }
    return <div className={`relative ${className} overflow-hidden`}>
      {imageLoading && <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-purple-300 border-t-purple-600 rounded-full animate-spin"></div>
      </div>}
      <img
        src={isPlaying ? src : "https://static-us-img.skywork.ai/prod/user/head_picture/2011321668439171072_podcast.jpg?image_process=quality,q_90/resize,w_1280/format,webp"}
        alt={alt}
        className={`w-full h-full object-cover transition-all duration-300 ${imageLoading ? 'opacity-0' : 'opacity-100'
          } ${isPlaying ? 'scale-105' : ''
          }`}
        onError={handleImageError}
        onLoad={handleImageLoad}
      />

      {/* Animação de ondas quando tocando */}
      {isPlaying && <>
        {/* Overlay com ondas */}
        <div className="absolute inset-0 bg-purple-600 bg-opacity-20 flex items-center justify-center">
          <WaveAnimation isPlaying={isPlaying} size="md" />
        </div>

        {/* Efeito ripple */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-white border-opacity-50 rounded-full ripple-animation"></div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 border-2 border-white border-opacity-30 rounded-full ripple-animation" style={{
            animationDelay: '0.5s'
          }}></div>
        </div>
      </>}
    </div>;
  };
interface Episode {
  id: string;
  title: string;
  description: string;
  pubDate: string;
  duration: string;
  audioUrl: string;
  imageUrl: string;
  isNew?: boolean;
}
interface PodcastData {
  title: string;
  description: string;
  imageUrl: string;
  episodes: Episode[];
}
const Index = () => {
  const [podcastData, setPodcastData] = useState<PodcastData | null>(null);
  const [displayedEpisodes, setDisplayedEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [episodesToShow, setEpisodesToShow] = useState(8);

  // Estados do player de áudio
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [lastCheckTime, setLastCheckTime] = useState<Date>(new Date());
  const [autoUpdateActive, setAutoUpdateActive] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [newEpisodesCount, setNewEpisodesCount] = useState(0);
  const [knownEpisodeIds, setKnownEpisodeIds] = useState<Set<string>>(new Set());
  const {
    toast
  } = useToast();
  const RSS_URL = 'https://anchor.fm/s/f9d0aeb8/podcast/rss';
  // Múltiplos proxies CORS para maior confiabilidade
  const CORS_PROXIES = ['https://api.allorigins.win/get?url=', 'https://corsproxy.io/?', 'https://cors-anywhere.herokuapp.com/', 'https://api.codetabs.com/v1/proxy?quest='];

  // Dados de fallback para demonstração
  const FALLBACK_DATA: PodcastData = {
    title: "Podcast Demo",
    description: "Demonstração da landing page com RSS automático",
    imageUrl: "/placeholder.svg",
    episodes: [{
      id: "demo-1",
      title: "Episódio de Demonstração 1",
      description: "Este é um episódio de demonstração para mostrar como a landing page funciona com atualização automática via RSS.",
      pubDate: new Date().toISOString(),
      duration: "25:30",
      audioUrl: "#",
      imageUrl: "/logo.jpg"
    }, {
      id: "demo-2",
      title: "Episódio de Demonstração 2",
      description: "Segundo episódio mostrando as funcionalidades de notificação e detecção de novos conteúdos.",
      pubDate: new Date(Date.now() - 86400000).toISOString(),
      duration: "32:15",
      audioUrl: "#",
      imageUrl: "/logo.jpg"
    }, {
      id: "demo-3",
      title: "Episódio de Demonstração 3",
      description: "Terceiro episódio demonstrando o layout responsivo em 4 colunas e carregamento progressivo.",
      pubDate: new Date(Date.now() - 172800000).toISOString(),
      duration: "28:45",
      audioUrl: "#",
      imageUrl: "/logo.jpg"
    }, {
      id: "demo-4",
      title: "Episódio de Demonstração 4",
      description: "Quarto episódio mostrando a funcionalidade de verificação a cada minuto.",
      pubDate: new Date(Date.now() - 259200000).toISOString(),
      duration: "35:20",
      audioUrl: "#",
      imageUrl: "/logo.jpg"
    }, {
      id: "demo-5",
      title: "Episódio de Demonstração 5",
      description: "Quinto episódio demonstrando badges visuais e contador dinâmico.",
      pubDate: new Date(Date.now() - 345600000).toISOString(),
      duration: "30:10",
      audioUrl: "#",
      imageUrl: "/logo.jpg"
    }, {
      id: "demo-6",
      title: "Episódio de Demonstração 6",
      description: "Sexto episódio mostrando o sistema de logs detalhados no console.",
      pubDate: new Date(Date.now() - 432000000).toISOString(),
      duration: "27:55",
      audioUrl: "#",
      imageUrl: "/logo.jpg"
    }, {
      id: "demo-7",
      title: "Episódio de Demonstração 7",
      description: "Sétimo episódio demonstrando a performance otimizada e cache inteligente.",
      pubDate: new Date(Date.now() - 518400000).toISOString(),
      duration: "33:40",
      audioUrl: "#",
      imageUrl: "/logo.jpg"
    }, {
      id: "demo-8",
      title: "Episódio de Demonstração 8",
      description: "Oitavo episódio mostrando todas as funcionalidades da landing page em ação.",
      pubDate: new Date(Date.now() - 604800000).toISOString(),
      duration: "29:25",
      audioUrl: "#",
      imageUrl: "/logo.jpg"
    }]
  };

  // Funções do player de áudio
  const playEpisode = (episode: Episode) => {
    if (currentEpisode?.id === episode.id) {
      // Se é o mesmo episódio, pausar/reproduzir
      if (isPlaying) {
        audioRef.current?.pause();
        setIsPlaying(false);
      } else {
        audioRef.current?.play();
        setIsPlaying(true);
      }
    } else {
      // Novo episódio
      setCurrentEpisode(episode);
      setIsPlaying(true);
      if (audioRef.current) {
        audioRef.current.src = episode.audioUrl;
        audioRef.current.play();
      }
      toast({
        title: "Reproduzindo",
        description: episode.title
      });
    }
  };
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };
  const handleEnded = () => {
    setIsPlaying(false);
    // Auto-play próximo episódio
    if (currentEpisode && displayedEpisodes.length > 0) {
      const currentIndex = displayedEpisodes.findIndex(ep => ep.id === currentEpisode.id);
      if (currentIndex < displayedEpisodes.length - 1) {
        const nextEpisode = displayedEpisodes[currentIndex + 1];
        setTimeout(() => playEpisode(nextEpisode), 1000);
      }
    }
  };
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  // Solicitar permissão para notificações
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationsEnabled(permission === 'granted');
      if (permission === 'granted') {
        toast({
          title: "Notificações ativadas",
          description: "Você será notificado sobre novos episódios"
        });
      }
    }
  };

  // Mostrar notificação de novo episódio
  const showNotification = (episode: Episode) => {
    if (notificationsEnabled && 'Notification' in window) {
      new Notification(`Novo episódio disponível!`, {
        body: episode.title,
        icon: episode.imageUrl,
        tag: episode.id
      });
    }
  };

  // Parser XML para RSS
  const parseRSSFeed = (xmlText: string): PodcastData => {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
    const channel = xmlDoc.querySelector('channel');
    if (!channel) throw new Error('Invalid RSS feed');
    const title = channel.querySelector('title')?.textContent || 'Podcast';
    const description = channel.querySelector('description')?.textContent || '';
    const imageUrl = channel.querySelector('image url')?.textContent || channel.querySelector('itunes\\:image')?.getAttribute('href') || '/logo.jpg';
    const items = Array.from(xmlDoc.querySelectorAll('item'));
    const episodes: Episode[] = items.map((item, index) => {
      const guid = item.querySelector('guid')?.textContent || item.querySelector('link')?.textContent || `episode-${index}`;

      // Extrair imagem do episódio com múltiplas fontes
      let episodeImageUrl = imageUrl; // Fallback para imagem do podcast

      // 1. Tentar itunes:image do episódio (mais comum)
      const itunesImage = item.querySelector('itunes\\:image')?.getAttribute('href');
      if (itunesImage && itunesImage !== imageUrl) {
        episodeImageUrl = itunesImage;
        console.log(`Imagem iTunes encontrada para "${item.querySelector('title')?.textContent}": ${itunesImage}`);
      }

      // 2. Tentar extrair de media:content ou media:thumbnail
      const mediaContent = item.querySelector('media\\:content')?.getAttribute('url');
      const mediaThumbnail = item.querySelector('media\\:thumbnail')?.getAttribute('url');
      if (mediaThumbnail) {
        episodeImageUrl = mediaThumbnail;
      } else if (mediaContent && (mediaContent.includes('.jpg') || mediaContent.includes('.png') || mediaContent.includes('.jpeg'))) {
        episodeImageUrl = mediaContent;
      }

      // 3. Tentar extrair imagem do conteúdo HTML da descrição
      const description = item.querySelector('description')?.textContent || '';
      const imgMatch = description.match(/<img[^>]+src=["']([^"']+)["'][^>]*>/i);
      if (imgMatch && imgMatch[1]) {
        episodeImageUrl = imgMatch[1];
      }

      // 4. Tentar extrair de content:encoded
      const contentEncoded = item.querySelector('content\\:encoded')?.textContent || '';
      const contentImgMatch = contentEncoded.match(/<img[^>]+src=["']([^"']+)["'][^>]*>/i);
      if (contentImgMatch && contentImgMatch[1]) {
        episodeImageUrl = contentImgMatch[1];
      }

      // 5. Para Anchor.fm, tentar construir URL da imagem baseada no GUID
      if (episodeImageUrl === imageUrl && guid.includes('anchor.fm')) {
        // Anchor.fm geralmente tem padrão de URL de imagem
        const anchorMatch = guid.match(/anchor\.fm\/s\/([a-f0-9]+)\/podcast\/play\/([a-f0-9]+)/);
        if (anchorMatch) {
          episodeImageUrl = `https://d3t3ozftmdmh3i.cloudfront.net/production/podcast_uploaded_episode400/${anchorMatch[1]}/${anchorMatch[2]}.jpg`;
        }
      }

      // Limpar e processar duração
      let duration = item.querySelector('itunes\\:duration')?.textContent || 'N/A';
      if (duration === 'N/A') {
        // Tentar extrair de outros campos
        const durationAlt = item.querySelector('duration')?.textContent;
        if (durationAlt) duration = durationAlt;
      }
      return {
        id: guid,
        title: item.querySelector('title')?.textContent || 'Episódio sem título',
        description: description.replace(/<[^>]*>/g, '').trim() || 'Sem descrição disponível',
        pubDate: item.querySelector('pubDate')?.textContent || '',
        duration: duration,
        audioUrl: item.querySelector('enclosure')?.getAttribute('url') || '',
        imageUrl: episodeImageUrl
      };
    });
    return {
      title,
      description,
      imageUrl,
      episodes
    };
  };

  // Função para tentar um proxy com timeout
  const tryProxy = async (proxyUrl: string, timeout = 8000) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    try {
      let response;
      let xmlContent;
      if (proxyUrl.includes('allorigins')) {
        response = await fetch(`${proxyUrl}${encodeURIComponent(RSS_URL)}`, {
          signal: controller.signal
        });
        const data = await response.json();
        if (!data.contents) throw new Error('Sem conteúdo no allorigins');
        xmlContent = data.contents;
      } else if (proxyUrl.includes('codetabs')) {
        response = await fetch(`${proxyUrl}${encodeURIComponent(RSS_URL)}`, {
          signal: controller.signal
        });
        xmlContent = await response.text();
      } else {
        response = await fetch(`${proxyUrl}${RSS_URL}`, {
          signal: controller.signal
        });
        xmlContent = await response.text();
      }
      clearTimeout(timeoutId);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      // Verificar se o conteúdo é XML válido
      if (!xmlContent || !xmlContent.includes('<rss') && !xmlContent.includes('<channel')) {
        throw new Error('Conteúdo não é RSS válido');
      }
      return xmlContent;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  };

  // Buscar dados do RSS com estratégia otimizada
  const fetchRSSData = useCallback(async (isUpdate = false) => {
    const startTime = Date.now();

    // Se não for update, mostrar fallback imediatamente e tentar RSS em paralelo
    if (!isUpdate) {
      console.log(`[${new Date().toLocaleTimeString()}] Carregando dados de demonstração enquanto busca RSS...`);
      setPodcastData(FALLBACK_DATA);
      setKnownEpisodeIds(new Set(FALLBACK_DATA.episodes.map(ep => ep.id)));
      setLoading(false);
      toast({
        title: "Carregando...",
        description: "Dados de demonstração carregados. Buscando RSS real..."
      });
    }
    try {
      console.log(`[${new Date().toLocaleTimeString()}] ${isUpdate ? 'Verificando' : 'Buscando'} RSS em paralelo...`);

      // Tentar todos os proxies em paralelo com timeout de 10s
      const promises = CORS_PROXIES.map((proxy, index) => tryProxy(proxy, 10000).then(content => ({
        success: true,
        content,
        proxy: index + 1
      })).catch(error => ({
        success: false,
        error,
        proxy: index + 1
      })));

      // Usar Promise.allSettled para aguardar todos ou o primeiro sucesso
      const results = await Promise.allSettled(promises);

      // Encontrar o primeiro resultado bem-sucedido
      let xmlContent = null;
      let successProxy = null;
      for (const result of results) {
        if (result.status === 'fulfilled' && result.value.success) {
          xmlContent = result.value.content;
          successProxy = result.value.proxy;
          break;
        }
      }
      if (!xmlContent) {
        // Se todos falharam, listar os erros
        const errors = results.filter(r => r.status === 'fulfilled' && !r.value.success).map(r => r.status === 'fulfilled' ? `Proxy ${r.value.proxy}: ${r.value.error}` : 'Erro desconhecido');
        throw new Error(`Todos os proxies falharam: ${errors.join(', ')}`);
      }
      const parsedData = parseRSSFeed(xmlContent);
      const loadTime = Date.now() - startTime;
      console.log(`[${new Date().toLocaleTimeString()}] RSS carregado com sucesso! Proxy ${successProxy}, ${parsedData.episodes.length} episódios, ${loadTime}ms`);
      if (isUpdate && podcastData) {
        // Detectar novos episódios por ID
        const newEpisodes = parsedData.episodes.filter(ep => !knownEpisodeIds.has(ep.id));
        if (newEpisodes.length > 0) {
          console.log(`[${new Date().toLocaleTimeString()}] ${newEpisodes.length} novos episódios detectados!`);

          // Marcar como novos
          const updatedEpisodes = parsedData.episodes.map(ep => ({
            ...ep,
            isNew: !knownEpisodeIds.has(ep.id)
          }));
          setPodcastData({
            ...parsedData,
            episodes: updatedEpisodes
          });
          setNewEpisodesCount(prev => prev + newEpisodes.length);

          // Notificar sobre novos episódios
          newEpisodes.forEach(episode => {
            showNotification(episode);
          });
          toast({
            title: `${newEpisodes.length} novo(s) episódio(s)!`,
            description: newEpisodes[0].title
          });
        } else {
          console.log(`[${new Date().toLocaleTimeString()}] Nenhum novo episódio encontrado`);
        }

        // Atualizar IDs conhecidos
        setKnownEpisodeIds(new Set(parsedData.episodes.map(ep => ep.id)));
        toast({
          title: "RSS carregado!",
          description: `${parsedData.episodes.length} episódios encontrados em ${loadTime}ms`
        });
      } else {
        // Carregamento inicial ou substituição do fallback
        setPodcastData(parsedData);
        setKnownEpisodeIds(new Set(parsedData.episodes.map(ep => ep.id)));
        if (!isUpdate) {
          toast({
            title: "RSS conectado!",
            description: `${parsedData.episodes.length} episódios reais carregados`
          });
        }
      }
      setLastCheckTime(new Date());
    } catch (error) {
      const loadTime = Date.now() - startTime;
      console.error(`[${new Date().toLocaleTimeString()}] Falha ao carregar RSS (${loadTime}ms):`, error);
      if (!isUpdate) {
        // Manter dados de fallback se já carregados
        if (!podcastData) {
          console.log('Mantendo dados de demonstração');
        }
        toast({
          title: "RSS indisponível",
          description: "Usando dados de demonstração. Tentativa automática em 1 min.",
          variant: "destructive"
        });
      }
    }
    if (!isUpdate) {
      setLoading(false);
    }
  }, [podcastData, knownEpisodeIds, toast, notificationsEnabled]);

  // Carregar mais episódios
  const loadMoreEpisodes = () => {
    setLoadingMore(true);
    setTimeout(() => {
      setEpisodesToShow(prev => prev + 8);
      setLoadingMore(false);
    }, 500);
  };

  // Atualizar episódios exibidos
  useEffect(() => {
    if (podcastData) {
      setDisplayedEpisodes(podcastData.episodes.slice(0, episodesToShow));
    }
  }, [podcastData, episodesToShow]);

  // Carregamento inicial
  useEffect(() => {
    fetchRSSData();
  }, []);

  // Auto-update a cada 1 minuto
  useEffect(() => {
    if (!autoUpdateActive) return;
    const interval = setInterval(() => {
      fetchRSSData(true);
    }, 60000); // 1 minuto

    return () => clearInterval(interval);
  }, [fetchRSSData, autoUpdateActive]);

  // Formatar data
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return 'Data inválida';
    }
  };

  // Limpar badges de "novo"
  const clearNewBadges = () => {
    if (podcastData) {
      const updatedEpisodes = podcastData.episodes.map(ep => ({
        ...ep,
        isNew: false
      }));
      setPodcastData({
        ...podcastData,
        episodes: updatedEpisodes
      });
      setNewEpisodesCount(0);
    }
  };
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-lg text-gray-600 mb-2">Carregamento Ultra-Rápido</p>
        <p className="text-sm text-gray-500">Testando 4 proxies em paralelo...</p>
        <div className="mt-4 flex justify-center space-x-2">
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{
            animationDelay: '0.1s'
          }}></div>
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{
            animationDelay: '0.2s'
          }}></div>
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{
            animationDelay: '0.3s'
          }}></div>
        </div>
      </div>
    </div>;
  }
  if (!podcastData) {
    return <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="text-center">
        <p className="text-lg text-red-600">Erro ao carregar o podcast</p>
        <Button onClick={() => fetchRSSData()} className="mt-4">
          Tentar novamente
        </Button>
      </div>
    </div>;
  }
  return <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
    {/* Header */}
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <EpisodeImage src={podcastData.imageUrl} alt={podcastData.title} className="w-16 h-16 rounded-lg shadow-md" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Etílico Podcasts</h1>
              <div className="flex items-center space-x-2 text-gray-600">
                <span>Visitem</span>
                <a
                  href="https://updomquixote.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-600 hover:text-purple-800 font-medium underline transition-colors duration-200"
                >
                  Up Dom Quixote
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {newEpisodesCount > 0 && <Badge variant="destructive" className="animate-pulse">
              +{newEpisodesCount} novos
            </Badge>}

            {/* Indicador de reprodução */}
            {currentEpisode && isPlaying && <div className="flex items-center space-x-2 px-3 py-1 bg-purple-100 rounded-full">
              <WaveAnimation isPlaying={isPlaying} size="sm" />
              <span className="text-xs text-purple-700 font-medium">TOCANDO</span>
            </div>}

            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={notificationsEnabled ? () => setNotificationsEnabled(false) : requestNotificationPermission}>
                {notificationsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                {notificationsEnabled ? 'Ativadas' : 'Ativar'}
              </Button>

              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <div className={`w-2 h-2 rounded-full ${autoUpdateActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                <span>{autoUpdateActive ? 'Atualização automática ativa' : 'Atualização pausada'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Status Bar */}
        <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-4">
            <span>Exibindo {displayedEpisodes.length} episódios em 4 colunas</span>
            <span>•</span>
            <span>Total: {podcastData.episodes.length} episódios</span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <ImageIcon className="w-3 h-3" />
              <span>Capas individuais carregadas</span>
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span>Última verificação: {lastCheckTime.toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </header>

    {/* Episodes Grid */}
    <main className={`max-w-7xl mx-auto px-4 py-8 ${currentEpisode ? 'pb-24' : ''}`}>
      {newEpisodesCount > 0 && <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Rss className="w-5 h-5 text-green-600" />
            <span className="text-green-800 font-medium">
              {newEpisodesCount} novo(s) episódio(s) detectado(s)!
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={clearNewBadges}>
            Marcar como visto
          </Button>
        </div>
      </div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {displayedEpisodes.map(episode => <Card key={episode.id} className="hover:shadow-lg transition-shadow duration-300 relative">
          {episode.isNew && <Badge className="absolute -top-2 -right-2 z-10 bg-red-500 animate-bounce">
            NOVO
          </Badge>}

          <CardHeader className="pb-3">
            <div className="aspect-square mb-3 overflow-hidden rounded-lg group relative podcast-shadow">
              <EpisodeImage src={episode.imageUrl} alt={episode.title} className="w-full h-full group-hover:scale-105 transition-transform duration-300" isPlaying={currentEpisode?.id === episode.id && isPlaying} />
              {/* Overlay com ícone de play */}
              <div className="absolute inset-0 transition-all duration-300 flex items-center justify-center bg-opacity-0 group-hover:bg-opacity-30 bg-[rgb(4,4,4)]">
                {currentEpisode?.id === episode.id && isPlaying ? <div className="flex flex-col items-center space-y-2">
                  <Volume2 className="w-6 h-6 text-white animate-pulse" />
                  <WaveAnimation isPlaying={isPlaying} size="lg" />
                  <div className="text-xs text-white font-medium animate-pulse">
                    TOCANDO
                  </div>
                </div> : <Play className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />}
              </div>
            </div>
            <CardTitle className="text-lg leading-tight line-clamp-2">
              {episode.title}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <p className="text-sm text-gray-600 mb-4 line-clamp-3">
              {episode.description}
            </p>

            <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
              <div className="flex items-center space-x-1">
                <Calendar className="w-3 h-3" />
                <span>{formatDate(episode.pubDate)}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{episode.duration}</span>
              </div>
            </div>

            {episode.audioUrl && <Button className={`w-full ${currentEpisode?.id === episode.id && isPlaying ? 'bg-purple-600 hover:bg-purple-700' : ''}`} onClick={() => playEpisode(episode)}>
              {currentEpisode?.id === episode.id && isPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
              {currentEpisode?.id === episode.id && isPlaying ? 'Pausar' : 'Ouvir Episódio'}
            </Button>}
          </CardContent>
        </Card>)}
      </div>

      {/* Load More Button */}
      {displayedEpisodes.length < podcastData.episodes.length && <div className="text-center mt-8">
        <Button onClick={loadMoreEpisodes} disabled={loadingMore} size="lg" className="px-8">
          {loadingMore ? <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Carregando...
          </> : `Carregar mais 8 episódios`}
        </Button>
      </div>}
    </main>

    {/* Player de Áudio Fixo */}
    {currentEpisode && <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center space-x-4">
          {/* Imagem do Episódio */}
          <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
            <EpisodeImage src={currentEpisode.imageUrl} alt={currentEpisode.title} className="w-full h-full" isPlaying={isPlaying} />
          </div>

          {/* Informações do Episódio */}
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-gray-900 truncate">
              {currentEpisode.title}
            </h4>
            <p className="text-xs text-gray-500 truncate">
              {podcastData?.title}
            </p>
          </div>

          {/* Controles */}
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={() => {
              const currentIndex = displayedEpisodes.findIndex(ep => ep.id === currentEpisode.id);
              if (currentIndex > 0) {
                playEpisode(displayedEpisodes[currentIndex - 1]);
              }
            }} disabled={displayedEpisodes.findIndex(ep => ep.id === currentEpisode.id) === 0}>
              <SkipBack className="w-4 h-4" />
            </Button>

            <Button variant="ghost" size="sm" onClick={() => playEpisode(currentEpisode)} className={`relative ${isPlaying ? 'bg-purple-100' : ''}`}>
              {isPlaying ? <div className="flex items-center space-x-2">
                <Pause className="w-5 h-5" />
                <WaveAnimation isPlaying={isPlaying} size="sm" />
              </div> : <Play className="w-5 h-5" />}
            </Button>

            <Button variant="ghost" size="sm" onClick={() => {
              const currentIndex = displayedEpisodes.findIndex(ep => ep.id === currentEpisode.id);
              if (currentIndex < displayedEpisodes.length - 1) {
                playEpisode(displayedEpisodes[currentIndex + 1]);
              }
            }} disabled={displayedEpisodes.findIndex(ep => ep.id === currentEpisode.id) === displayedEpisodes.length - 1}>
              <SkipForward className="w-4 h-4" />
            </Button>
          </div>

          {/* Barra de Progresso */}
          <div className="flex-1 max-w-xs">
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <span>{formatTime(currentTime)}</span>
              <input type="range" min="0" max={duration || 0} value={currentTime} onChange={handleSeek} className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controle de Volume */}
          <div className="flex items-center space-x-2">
            <Volume2 className="w-4 h-4 text-gray-500" />
            <input type="range" min="0" max="1" step="0.1" value={volume} onChange={e => {
              const newVolume = parseFloat(e.target.value);
              setVolume(newVolume);
              if (audioRef.current) {
                audioRef.current.volume = newVolume;
              }
            }} className="w-20 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
          </div>
        </div>
      </div>
    </div>}

    {/* Elemento de Áudio */}
    <audio ref={audioRef} onTimeUpdate={handleTimeUpdate} onLoadedMetadata={handleLoadedMetadata} onEnded={handleEnded} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} />
  </div>;
};
export default Index;