"use client"
import React, { useState, useEffect, useContext } from 'react'
import { Button } from '@/components/ui/button'
import { useUser } from '@clerk/nextjs'
import EmptyState from './_components/EmptyState'
import Link from 'next/link'
import axios from 'axios'
import VideoCard from './_components/VideoList'
import { UserDetailContext } from '../_context/UserDetailContext'
import { 
  PlusCircle, 
  Filter, 
  Search, 
  Grid, 
  List, 
  RefreshCw,
  Zap,
  TrendingUp,
  Video as VideoIcon,
  Clock,
  Loader2
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"

// Define interface for video data
interface VideoItem {
  id: number;
  videoTitle: string;
  topic?: string;
  createdAt: string;
  duration?: number;
  imageUrl?: string;
  description?: string;
  audioUrl?: string;
  videoScript?: any[];
  captions?: any[];
  createdBy?: string;
}

const Dashboard = () => {
  const [videoList, setVideoList] = useState<VideoItem[]>([]);
  const [filteredVideos, setFilteredVideos] = useState<VideoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('newest');
  const { user } = useUser();
  const { userDetail } = useContext(UserDetailContext);

  const GetVideoList = async () => {
    if (!user?.primaryEmailAddress?.emailAddress) return;
    
    setIsLoading(true);
    try {
      const res = await axios.get(`/api/get-user-videos?email=${user.primaryEmailAddress.emailAddress}`);
      
      // Transform API response
      const videos: VideoItem[] = Array.isArray(res.data) ? res.data.map((item: any) => ({
        id: item.id || Date.now(),
        videoTitle: item.videoTitle || 'Untitled Video',
        topic: item.topic || 'General',
        createdAt: item.createdAt || new Date().toISOString(),
        duration: item.duration || 15,
        imageUrl: item.imageUrl || item.imageList?.[0] || '',
        description: item.description || 'AI generated short video',
        audioUrl: item.audioUrl || item.audioFileUrl || '',
        videoScript: item.videoScript || item.Script || [],
        captions: item.captions || [],
        createdBy: item.createdBy || ''
      })) : [];
      
      setVideoList(videos);
      setFilteredVideos(videos);
    } catch (error) {
      console.error("Error fetching videos:", error);
      setVideoList([]);
      setFilteredVideos([]);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (user) GetVideoList();
  }, [user]);

  useEffect(() => {
    let results = [...videoList];

    // Search filter
    if (searchTerm) {
      results = results.filter(video => 
        video.videoTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        video.topic?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Type filter
    if (filterType !== 'all') {
      results = results.filter(video => video.topic === filterType);
    }

    // Sort
    if (sortBy === 'newest') {
      results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'oldest') {
      results.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (sortBy === 'title') {
      results.sort((a, b) => (a.videoTitle || '').localeCompare(b.videoTitle || ''));
    }

    setFilteredVideos(results);
  }, [searchTerm, filterType, sortBy, videoList]);

  // Calculate stats
  const stats = {
    totalVideos: videoList.length,
    totalDuration: videoList.reduce((acc, video) => acc + (video.duration || 15), 0),
    creditsUsed: videoList.length * 10,
    videosThisMonth: videoList.filter(v => {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      return new Date(v.createdAt) > monthAgo;
    }).length
  };

  // Function to clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setFilterType('all');
    setSortBy('newest');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="container mx-auto px-4 md:px-8 py-8 md:py-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">My Video Studio</h1>
              <p className="text-purple-100 max-w-2xl">
                Welcome back{user?.firstName ? `, ${user.firstName}` : ''}! Manage your AI-generated videos.
              </p>
              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <VideoIcon className="h-4 w-4" />
                  <span className="font-medium">{stats.totalVideos} videos</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span className="font-medium">{stats.totalDuration}s total</span>
                </div>
                {userDetail && (
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    <span className="font-medium">{userDetail.credits} credits left</span>
                  </div>
                )}
              </div>
            </div>
            <Link href={'/dashboard/create-new'} className="w-full md:w-auto">
              <Button 
                size="lg" 
                className="w-full md:w-auto bg-white text-purple-600 hover:bg-gray-100 gap-2"
              >
                <PlusCircle className="h-5 w-5" />
                Create New Video
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 md:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Videos</p>
                <p className="text-2xl font-bold">{stats.totalVideos}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <VideoIcon className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">This Month</p>
                <p className="text-2xl font-bold">{stats.videosThisMonth}</p>
              </div>
              <div className="p-3 bg-pink-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-pink-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Credits Used</p>
                <p className="text-2xl font-bold">{stats.creditsUsed}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Zap className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Duration</p>
                <p className="text-2xl font-bold">{stats.totalDuration}s</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="bg-white rounded-xl border p-6 mb-8 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="w-full md:w-1/3 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search videos by title or topic..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4 w-full md:w-auto">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Historical">Historical</SelectItem>
                  <SelectItem value="Motivational">Motivational</SelectItem>
                  <SelectItem value="Scary Story">Scary Story</SelectItem>
                  <SelectItem value="Fun Fact">Fun Fact</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="title">Title A-Z</SelectItem>
                </SelectContent>
              </Select>

              <Tabs value={viewMode} onValueChange={setViewMode} className="hidden md:flex">
                <TabsList>
                  <TabsTrigger value="grid">
                    <Grid className="h-4 w-4" />
                  </TabsTrigger>
                  <TabsTrigger value="list">
                    <List className="h-4 w-4" />
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <Button 
                variant="outline" 
                onClick={GetVideoList}
                disabled={isLoading}
                className="gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">My Videos</h2>
            {videoList.length > 0 && (
              <p className="text-gray-600">
                Showing {filteredVideos.length} of {videoList.length} videos
                {searchTerm && (
                  <span className="ml-2">
                    for "<span className="font-medium">{searchTerm}</span>"
                  </span>
                )}
              </p>
            )}
          </div>
          
          {(filterType !== 'all' || searchTerm) && (
            <Badge variant="secondary" className="gap-2 cursor-pointer" onClick={clearFilters}>
              Clear Filters
              <span className="ml-1">×</span>
            </Badge>
          )}
        </div>

        {/* Videos Grid/List */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-12 w-12 text-purple-600 animate-spin mb-4" />
            <p className="text-gray-600">Loading your videos...</p>
          </div>
        ) : filteredVideos.length === 0 ? (
          <EmptyState 
            isEmpty={videoList.length === 0}            
            onRefresh={async () => { clearFilters() }}
          />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredVideos.map((video) => (
              <VideoCard 
                video={video} 
                key={video.id}
                onRefresh={GetVideoList}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredVideos.map((video) => (
              <div key={video.id} className="bg-white border rounded-xl p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="w-32 h-32 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg overflow-hidden flex-shrink-0">
                    {video.imageUrl ? (
                      <img 
                        src={video.imageUrl} 
                        alt={video.videoTitle}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <VideoIcon className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg text-gray-900 mb-1">
                          {video.videoTitle}
                        </h3>
                        <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                          {video.description}
                        </p>
                      </div>
                      <Button size="sm" variant="ghost">View</Button>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>{video.duration || 15} seconds</span>
                      <span>•</span>
                      <Badge variant="outline">{video.topic || "General"}</Badge>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Stats Bar */}
        {videoList.length > 0 && (
          <div className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white rounded-xl shadow-sm">
                  <Zap className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-gray-900">Pro Tip</h3>
                  <p className="text-gray-600">
                    You've created {stats.videosThisMonth} videos this month. 
                    Keep going to unlock more features!
                  </p>
                </div>
              </div>
              <Link href="/dashboard/create-new">
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Create Another
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard