import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '../contexts/AuthContext';
import { useChallenge } from '../contexts/ChallengeContext';
import { generateJournalPDF } from '../utils/certificateGenerator';
import { ArrowLeft, Save, Download, Calendar, Plus, Edit, Sun, Moon, Flame } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Journal() {
  const { user } = useAuth();
  const { challengeData } = useChallenge();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [showNewEntry, setShowNewEntry] = useState(false);

  // Current entry state
  const [currentEntry, setCurrentEntry] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    dayNumber: challengeData?.currentDay || 1,
    morningIntentions: {
      mainGoal: '',
      affirmation: '',
      energyLevel: 5
    },
    challengeTracking: {
      walk30min: false,
      workout30min: false,
      water3L: false,
      greenJuice: false,
      quranPage: false,
      read10pages: false,
      meditation15min: false,
      journalComplete: false
    },
    reflections: {
      gratefulFor: '',
      challengedMe: '',
      lessonLearned: '',
      stayedDisciplined: '',
      disciplineReason: ''
    },
    tomorrowIntentions: {
      oneBetter: '',
      reward: ''
    }
  });

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    loadJournalEntries();
  }, [user]);

  const loadJournalEntries = async () => {
    try {
      // In demo mode, load from localStorage
      const storedEntries = localStorage.getItem(`journal_entries_${user.id}`);
      if (storedEntries) {
        const parsedEntries = JSON.parse(storedEntries);
        setEntries(parsedEntries);
        
        // Check if there's an entry for today
        const todayEntry = parsedEntries.find(entry => entry.date === today);
        if (todayEntry) {
          setCurrentEntry(todayEntry);
        }
      }
    } catch (error) {
      console.error('Error loading journal entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveEntry = async () => {
    if (!currentEntry.morningIntentions.mainGoal.trim()) {
      toast.error('Please enter your main goal for today');
      return;
    }

    try {
      setSaving(true);
      
      // In demo mode, save to localStorage
      const storedEntries = localStorage.getItem(`journal_entries_${user.id}`);
      let entries = storedEntries ? JSON.parse(storedEntries) : [];
      
      const entryToSave = {
        ...currentEntry,
        id: editingEntry?.id || Date.now().toString(),
        user_id: user.id,
        created_at: editingEntry?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      if (editingEntry) {
        // Update existing entry
        entries = entries.map(entry => 
          entry.id === editingEntry.id ? entryToSave : entry
        );
        toast.success('Journal entry updated!');
      } else {
        // Add new entry
        entries.push(entryToSave);
        toast.success('Journal entry saved!');
      }

      localStorage.setItem(`journal_entries_${user.id}`, JSON.stringify(entries));
      setEntries(entries);
      setEditingEntry(null);
      setShowNewEntry(false);
      
    } catch (error) {
      toast.error('Failed to save entry');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const startNewEntry = () => {
    setCurrentEntry({
      date: format(new Date(), 'yyyy-MM-dd'),
      dayNumber: challengeData?.currentDay || 1,
      morningIntentions: {
        mainGoal: '',
        affirmation: '',
        energyLevel: 5
      },
      challengeTracking: {
        walk30min: false,
        workout30min: false,
        water3L: false,
        greenJuice: false,
        quranPage: false,
        read10pages: false,
        meditation15min: false,
        journalComplete: false
      },
      reflections: {
        gratefulFor: '',
        challengedMe: '',
        lessonLearned: '',
        stayedDisciplined: '',
        disciplineReason: ''
      },
      tomorrowIntentions: {
        oneBetter: '',
        reward: ''
      }
    });
    setEditingEntry(null);
    setShowNewEntry(true);
  };

  const editEntry = (entry) => {
    setCurrentEntry(entry);
    setEditingEntry(entry);
    setShowNewEntry(true);
  };

  const exportToPDF = async () => {
    if (entries.length === 0) {
      toast.error('No journal entries to export');
      return;
    }

    try {
      const result = await generateJournalPDF(entries, user);
      if (result.success) {
        toast.success(`Journal exported: ${result.filename}`);
      } else {
        toast.error('Failed to export journal. Please try again.');
      }
    } catch (error) {
      console.error('Journal export error:', error);
      toast.error('An error occurred while exporting your journal.');
    }
  };

  const updateMorningIntention = (field, value) => {
    setCurrentEntry(prev => ({
      ...prev,
      morningIntentions: {
        ...prev.morningIntentions,
        [field]: value
      }
    }));
  };

  const updateChallengeTracking = (habit, checked) => {
    setCurrentEntry(prev => ({
      ...prev,
      challengeTracking: {
        ...prev.challengeTracking,
        [habit]: checked
      }
    }));
  };

  const updateReflection = (field, value) => {
    setCurrentEntry(prev => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [field]: value
      }
    }));
  };

  const updateTomorrowIntention = (field, value) => {
    setCurrentEntry(prev => ({
      ...prev,
      tomorrowIntentions: {
        ...prev.tomorrowIntentions,
        [field]: value
      }
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-purple-300">Loading your journal...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <Link to="/dashboard">
            <Button variant="ghost" className="text-slate-400 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex gap-2">
            <Button
              onClick={startNewEntry}
              className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Entry
            </Button>
            <Button
              onClick={exportToPDF}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            Daily Journal
          </h1>
          <p className="text-slate-400">Structured reflection for your 75-day transformation</p>
        </motion.div>

        {/* Journal Entry Form */}
        {showNewEntry && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center justify-between">
                  <div className="flex items-center">
                    <Calendar className="w-5 h-5 mr-2" />
                    {editingEntry ? 'Edit Entry' : 'New Entry'} - Day {currentEntry.dayNumber} of 75
                  </div>
                  <div className="text-sm text-slate-400">
                    {format(new Date(currentEntry.date), 'MMMM d, yyyy')}
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8">
                
                {/* Morning Intentions */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white flex items-center">
                    <Sun className="w-5 h-5 mr-2 text-yellow-400" />
                    Morning Intentions 🌅
                  </h3>
                  <div className="grid gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        My main goal today:
                      </label>
                      <Input
                        value={currentEntry.morningIntentions.mainGoal}
                        onChange={(e) => updateMorningIntention('mainGoal', e.target.value)}
                        placeholder="What's your primary focus for today?"
                        className="bg-slate-700/50 border-slate-600 text-slate-100 placeholder:text-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Affirmation:
                      </label>
                      <Input
                        value={currentEntry.morningIntentions.affirmation}
                        onChange={(e) => updateMorningIntention('affirmation', e.target.value)}
                        placeholder="I am capable of..."
                        className="bg-slate-700/50 border-slate-600 text-slate-100 placeholder:text-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Energy level (1–10): {currentEntry.morningIntentions.energyLevel}
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={currentEntry.morningIntentions.energyLevel}
                        onChange={(e) => updateMorningIntention('energyLevel', parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
                      />
                    </div>
                  </div>
                </div>

                {/* Challenge Tracking */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white flex items-center">
                    <Flame className="w-5 h-5 mr-2 text-orange-400" />
                    Challenge Tracking ✅
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { key: 'walk30min', label: '30-min Walk' },
                      { key: 'workout30min', label: '30-min Workout' },
                      { key: 'water3L', label: '3L Water' },
                      { key: 'greenJuice', label: 'Green Juice' },
                      { key: 'quranPage', label: 'Memorized 1 page Quran' },
                      { key: 'read10pages', label: 'Read 10 pages non-fiction' },
                      { key: 'meditation15min', label: '15-min Meditation' },
                      { key: 'journalComplete', label: 'Journal' }
                    ].map((habit) => (
                      <div key={habit.key} className="flex items-center space-x-3">
                        <Checkbox
                          id={habit.key}
                          checked={currentEntry.challengeTracking[habit.key]}
                          onCheckedChange={(checked) => updateChallengeTracking(habit.key, checked)}
                          className="border-slate-600 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                        />
                        <label
                          htmlFor={habit.key}
                          className="text-slate-300 cursor-pointer"
                        >
                          {habit.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reflections */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white flex items-center">
                    <Moon className="w-5 h-5 mr-2 text-blue-400" />
                    Reflections 🌙
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        What I'm grateful for today:
                      </label>
                      <Textarea
                        value={currentEntry.reflections.gratefulFor}
                        onChange={(e) => updateReflection('gratefulFor', e.target.value)}
                        placeholder="Three things I'm grateful for..."
                        className="bg-slate-700/50 border-slate-600 text-slate-100 placeholder:text-slate-400"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        What challenged me today:
                      </label>
                      <Textarea
                        value={currentEntry.reflections.challengedMe}
                        onChange={(e) => updateReflection('challengedMe', e.target.value)}
                        placeholder="Obstacles I faced..."
                        className="bg-slate-700/50 border-slate-600 text-slate-100 placeholder:text-slate-400"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Lesson learned:
                      </label>
                      <Textarea
                        value={currentEntry.reflections.lessonLearned}
                        onChange={(e) => updateReflection('lessonLearned', e.target.value)}
                        placeholder="What did I learn about myself today?"
                        className="bg-slate-700/50 border-slate-600 text-slate-100 placeholder:text-slate-400"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Did I stay disciplined? Why/why not?
                      </label>
                      <div className="space-y-2">
                        <div className="flex gap-4">
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="disciplined"
                              value="yes"
                              checked={currentEntry.reflections.stayedDisciplined === 'yes'}
                              onChange={(e) => updateReflection('stayedDisciplined', e.target.value)}
                              className="mr-2"
                            />
                            <span className="text-slate-300">Yes</span>
                          </label>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="disciplined"
                              value="no"
                              checked={currentEntry.reflections.stayedDisciplined === 'no'}
                              onChange={(e) => updateReflection('stayedDisciplined', e.target.value)}
                              className="mr-2"
                            />
                            <span className="text-slate-300">No</span>
                          </label>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="disciplined"
                              value="partially"
                              checked={currentEntry.reflections.stayedDisciplined === 'partially'}
                              onChange={(e) => updateReflection('stayedDisciplined', e.target.value)}
                              className="mr-2"
                            />
                            <span className="text-slate-300">Partially</span>
                          </label>
                        </div>
                        <Textarea
                          value={currentEntry.reflections.disciplineReason}
                          onChange={(e) => updateReflection('disciplineReason', e.target.value)}
                          placeholder="Explain why..."
                          className="bg-slate-700/50 border-slate-600 text-slate-100 placeholder:text-slate-400"
                          rows={2}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tomorrow's Intentions */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white flex items-center">
                    <Flame className="w-5 h-5 mr-2 text-red-400" />
                    Tomorrow's Intentions 🔥
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        One thing I will do better:
                      </label>
                      <Input
                        value={currentEntry.tomorrowIntentions.oneBetter}
                        onChange={(e) => updateTomorrowIntention('oneBetter', e.target.value)}
                        placeholder="Tomorrow I will improve..."
                        className="bg-slate-700/50 border-slate-600 text-slate-100 placeholder:text-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Reward I'll give myself if I win tomorrow:
                      </label>
                      <Input
                        value={currentEntry.tomorrowIntentions.reward}
                        onChange={(e) => updateTomorrowIntention('reward', e.target.value)}
                        placeholder="My reward will be..."
                        className="bg-slate-700/50 border-slate-600 text-slate-100 placeholder:text-slate-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex gap-4">
                  <Button
                    onClick={saveEntry}
                    disabled={saving || !currentEntry.morningIntentions.mainGoal.trim()}
                    className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? 'Saving...' : editingEntry ? 'Update Entry' : 'Save Entry'}
                  </Button>
                  <Button
                    onClick={() => {
                      setShowNewEntry(false);
                      setEditingEntry(null);
                    }}
                    variant="outline"
                    className="border-slate-600 text-slate-300 hover:bg-slate-700"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Previous Entries */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-2xl font-bold text-white mb-6">Journal Entries</h2>
          <div className="space-y-4">
            {entries.length === 0 ? (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="p-8 text-center">
                  <p className="text-slate-400">No journal entries yet. Start your first structured entry above!</p>
                </CardContent>
              </Card>
            ) : (
              entries
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((entry, index) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="text-lg text-white flex items-center justify-between">
                          <div>
                            Day {entry.dayNumber} of 75 - {format(new Date(entry.date), 'MMMM d, yyyy')}
                          </div>
                          <Button
                            onClick={() => editEntry(entry)}
                            variant="ghost"
                            size="sm"
                            className="text-slate-400 hover:text-white"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="font-semibold text-purple-300 mb-2">🌅 Morning Goal:</h4>
                          <p className="text-slate-300">{entry.morningIntentions.mainGoal}</p>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-purple-300 mb-2">✅ Completed Habits:</h4>
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(entry.challengeTracking)
                              .filter(([_, completed]) => completed)
                              .map(([habit, _]) => (
                                <span
                                  key={habit}
                                  className="px-2 py-1 bg-green-600/20 text-green-300 rounded-full text-sm"
                                >
                                  {habit.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                </span>
                              ))}
                          </div>
                        </div>

                        {entry.reflections.gratefulFor && (
                          <div>
                            <h4 className="font-semibold text-purple-300 mb-2">🙏 Grateful For:</h4>
                            <p className="text-slate-300">{entry.reflections.gratefulFor}</p>
                          </div>
                        )}

                        {entry.tomorrowIntentions.oneBetter && (
                          <div>
                            <h4 className="font-semibold text-purple-300 mb-2">🔥 Tomorrow's Focus:</h4>
                            <p className="text-slate-300">{entry.tomorrowIntentions.oneBetter}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

