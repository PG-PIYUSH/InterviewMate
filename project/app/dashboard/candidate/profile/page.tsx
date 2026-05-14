"use client";

import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/hooks/use-toast';
import TagInput from '@/components/ui/tag-input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [savedResources, setSavedResources] = useState<any[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const API_BASE = (process.env.NEXT_PUBLIC_API_BASE as string) || 'http://localhost:4000';

  const [skills, setSkills] = useState<string[]>([]);
  type Preference = { type: 'jobProfile' | 'company'; value: string };
  const [preferences, setPreferences] = useState<Preference[]>([]);
  const [workExperienceYears, setWorkExperienceYears] = useState(0);
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/student-profile/me`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        if (contentType.includes('application/json')) {
          const errBody = await res.json();
          throw new Error(errBody.message || 'Failed to fetch profile');
        }
        throw new Error('Failed to fetch profile');
      }
      if (!contentType.includes('application/json')) {
        throw new Error('Invalid response from server');
      }
      const json = await res.json();
      setProfile(json.profile);
      setSkills(json.profile.skills || []);
      setPreferences(json.profile.preferences || []);
      setWorkExperienceYears(json.profile.workExperienceYears || 0);
      setHeadline(json.profile.headline || '');
      setBio(json.profile.bio || '');
    } catch (err) {
      console.error(err);
      toast({ title: 'Error', description: 'Could not load profile' });
    } finally {
      setLoading(false);
    }
  };
                
                

  const onSave = async () => {
    setLoading(true);
    try {
      const payload = { skills, preferences, workExperienceYears, headline, bio };
      const res = await fetch(`${API_BASE}/api/student-profile/me`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user?.token}` },
        body: JSON.stringify(payload),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        if (contentType.includes('application/json')) {
          const err = await res.json();
          throw new Error(err.message || 'Update failed');
        }
        throw new Error('Update failed');
      }
      if (!contentType.includes('application/json')) {
        throw new Error('Invalid response from server');
      }
      const json = await res.json();
      setProfile(json.profile);
      toast({ title: 'Success', description: 'Profile updated' });
    } catch (err) {
      console.error(err);
      const message = (err as any)?.message || 'Could not update profile';
      toast({ title: 'Error', description: message });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await fetch(`${API_BASE}/api/student-profile/me/upload-resume`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${user?.token}` },
        body: formData,
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || 'Upload failed');
      }

      toast({ title: 'Success', description: 'Resume uploaded successfully!' });
      // Update the profile state with the new resume URL and key
      setProfile((prev: any) => ({
        ...prev,
        resumeUrl: result.resumeUrl,
        resumeKey: result.resumeKey,
      }));
      if (fileInputRef.current) {
        fileInputRef.current.value = ''; // Reset file input
      }
    } catch (err) {
      console.error(err);
      const message = (err as any)?.message || 'Could not upload resume';
      toast({ title: 'Error', description: message });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
            Your Profile
          </h1>
          <p className="mt-2 text-gray-400">Manage your personal information and resume</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Basic Info & Resume */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-gray-800/50 border-gray-700 shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl">Profile Details</CardTitle>
                <CardDescription>Basic information about you</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="headline" className="text-gray-300">Headline</Label>
                  <Input
                    id="headline"
                    className="mt-1 bg-gray-700/50 border-gray-600 text-white"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. Software Engineer"
                  />
                </div>
                <div>
                  <Label htmlFor="bio" className="text-gray-300">Bio</Label>
                  <Textarea
                    id="bio"
                    className="mt-1 bg-gray-700/50 border-gray-600 text-white"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                    rows={4}
                  />
                </div>
                <div>
                  <Label htmlFor="experience" className="text-gray-300">Work Experience (Years)</Label>
                  <Input
                    id="experience"
                    type="number"
                    min={0}
                    max={100}
                    className="mt-1 bg-gray-700/50 border-gray-600 text-white w-32"
                    value={workExperienceYears}
                    onChange={(e) => setWorkExperienceYears(Number(e.target.value))}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700 shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl">Resume</CardTitle>
                <CardDescription>Upload or update your resume</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    id="resume-upload"
                  />
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105"
                  >
                    {uploading ? 'Uploading...' : 'Choose File & Upload'}
                  </Button>
                </div>
                
                <div className="mt-4">
                  <Button
                    onClick={async () => {
                      try {
                        if (showSaved) {
                          setShowSaved(false);
                          return;
                        }
                        setLoadingSaved(true);
                        setShowSaved(true);
                        const res = await fetch(`${API_BASE}/api/resource/saved`, {
                          headers: { Authorization: `Bearer ${user?.token}` },
                        });
                        const json = await res.json();
                        if (!res.ok) throw new Error(json?.error || json?.message || 'Failed to fetch');
                        setSavedResources(json.data || []);
                      } catch (err) {
                        console.error('Fetch saved resources error', err);
                        toast({ title: 'Error', description: 'Could not load saved resources' });
                        setShowSaved(false);
                      } finally {
                        setLoadingSaved(false);
                      }
                    }}
                    className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-300 ease-in-out"
                  >
                    {loadingSaved ? 'Loading...' : (showSaved ? 'Hide Saved Resources' : 'View Saved Resources')}
                  </Button>
                </div>
                {profile?.resumeUrl && (
                  <div className="mt-4 p-3 bg-gray-700/30 rounded-lg border border-gray-600">
                    <p className="text-sm text-gray-300 break-words">
                      <span className="font-semibold">Current Resume:</span>{' '}
                      <a
                        href={profile.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 hover:underline transition-colors"
                      >
                        View Resume
                      </a>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Skills & Preferences */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-gray-800/50 border-gray-700 shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl">Skills</CardTitle>
                <CardDescription>Add your technical and professional skills</CardDescription>
              </CardHeader>
              <CardContent>
                <TagInput
                  value={skills}
                  onChange={setSkills}
                  placeholder="Add a skill (e.g., JavaScript) and press Enter"
                />
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700 shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl">Preferences</CardTitle>
                <CardDescription>Set your job and company preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {preferences.map((p, idx) => (
                  <div key={idx} className="flex items-end gap-3 p-3 bg-gray-700/20 rounded-lg">
                    <div className="flex-1">
                      <Label htmlFor={`type-${idx}`} className="text-gray-300">Type</Label>
                      <select
                        id={`type-${idx}`}
                        className="mt-1 w-full bg-gray-700/50 border border-gray-600 rounded-md p-2 text-white"
                        value={p.type}
                        onChange={(e) => {
                          const np = [...preferences];
                          np[idx] = { ...np[idx], type: e.target.value as Preference['type'] };
                          setPreferences(np);
                        }}
                      >
                        <option value="jobProfile">Job Profile</option>
                        <option value="company">Company</option>
                      </select>
                    </div>
                    <div className="flex-1">
                      <Label htmlFor={`value-${idx}`} className="text-gray-300">Value</Label>
                      <Input
                        id={`value-${idx}`}
                        className="mt-1 bg-gray-700/50 border-gray-600 text-white"
                        value={p.value}
                        onChange={(e) => {
                          const np = [...preferences];
                          np[idx] = { ...np[idx], value: e.target.value };
                          setPreferences(np);
                        }}
                        placeholder="e.g. Frontend Developer"
                      />
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        const np = preferences.filter((_, i) => i !== idx);
                        setPreferences(np);
                      }}
                      className="mt-6"
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  className="mt-4 border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-white"
                  onClick={() => setPreferences([...preferences, { type: 'jobProfile', value: '' }])}
                >
                  Add Preference
                </Button>
              </CardContent>
            </Card>

            <div className="flex justify-end pt-4">
              <Button
                onClick={onSave}
                disabled={loading}
                className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transition duration-300 ease-in-out transform hover:scale-105"
              >
                {loading ? 'Saving...' : 'Save All Changes'}
              </Button>
            </div>
          </div>
        </div>
        
        {/* Saved Resources Modal */}
        <Dialog open={showSaved} onOpenChange={setShowSaved}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Saved Resources</DialogTitle>
              <DialogDescription>Resources you've saved for later review</DialogDescription>
            </DialogHeader>

            <div className="mt-2 max-h-[60vh] overflow-y-auto space-y-3">
              {savedResources.length === 0 ? (
                <div className="text-gray-400">No saved resources found.</div>
              ) : (
                <ul className="space-y-3">
                  {savedResources.map((r) => (
                    <li key={r._id || r.id} className="p-3 bg-gray-800/30 rounded-md">
                      <a href={r.link} target="_blank" rel="noreferrer" className="text-cyan-300 hover:underline font-medium">
                        {r.title || r.link}
                      </a>
                      {r.source && <div className="text-xs text-gray-400">Source: {r.source}</div>}
                      {r.snippet && <div className="mt-1 text-sm text-gray-300">{r.snippet}</div>}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <DialogFooter>
              <Button onClick={() => setShowSaved(false)} className="bg-gray-700">Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
