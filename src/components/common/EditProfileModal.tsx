import { useState, useEffect } from 'react';
import { XMarkIcon, CheckIcon, ChevronDownIcon, ChevronUpIcon, MagnifyingGlassIcon } from '@heroicons/react/24/solid';
import { UserCircleIcon } from '@heroicons/react/24/solid';
import type { User } from '@/types';
import { CAREER_TAGS } from '@/utils/careerTags';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; role: string; interests: string }) => void;
  user: User;
  initialInterests: string;
}

// Flatten career tags so profile interests align with course interests
const ALL_INTERESTS: string[] = Array.from(
  new Set(
    Object.values(CAREER_TAGS)
      .flat()
  )
);

const CATEGORY_ENTRIES = Object.entries(CAREER_TAGS);

export const EditProfileModal = ({ isOpen, onClose, onSave, user, initialInterests }: EditProfileModalProps) => {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [interests, setInterests] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<string[]>(() => CATEGORY_ENTRIES.map(([key]) => key));

  useEffect(() => {
    if (isOpen) {
      setName(user.name);
      setRole(user.role);
      setInterests(initialInterests.split(',').map(i => i.trim()).filter(i => i));
      setSearch('');
    }
  }, [isOpen, user, initialInterests]);

  if (!isOpen) return null;

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const handleSave = () => {
    onSave({
      name,
      role,
      interests: interests.join(', ')
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">Edit Profile</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Avatar Placeholder */}
              <div className="flex justify-center mb-6">
                <div className="relative group cursor-pointer">
                  <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center text-gray-400 overflow-hidden">
                    <UserCircleIcon className="h-24 w-24" />
                  </div>
                  <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <span className="text-white text-xs font-bold">Change</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-neuRed focus:border-neuRed sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Interests</label>

                {/* Search box */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="relative flex-1">
                    <MagnifyingGlassIcon className="h-4 w-4 text-gray-400 absolute left-2 top-2.5" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search interests..."
                      className="w-full pl-7 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-neuRed focus:border-neuRed"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => { setSearch(''); setExpandedCategories(CATEGORY_ENTRIES.map(([key]) => key)); }}
                    className="text-xs font-bold text-gray-500 hover:text-neuRed"
                  >
                    Reset
                  </button>
                </div>

                <div className="space-y-2 border border-gray-200 rounded-md p-3 max-h-64 overflow-y-auto">
                  {CATEGORY_ENTRIES.map(([category, tags]) => {
                    const isExpanded = expandedCategories.includes(category);
                    // filter tags by search
                    const filteredTags = (tags as string[]).filter(tag =>
                      tag.toLowerCase().includes(search.toLowerCase())
                    );
                    if (search && filteredTags.length === 0) return null;
                    return (
                      <div key={category} className="border border-gray-100 rounded-md">
                        <button
                          type="button"
                          onClick={() => {
                            setExpandedCategories(prev =>
                              prev.includes(category)
                                ? prev.filter(c => c !== category)
                                : [...prev, category]
                            );
                          }}
                          className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50"
                        >
                          <span>{category.replace(/_/g, ' ')}</span>
                          {isExpanded ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />}
                        </button>
                        {isExpanded && (
                          <div className="flex flex-wrap gap-2 px-3 pb-3 pt-1">
                            {filteredTags.map((interest) => {
                              const isSelected = interests.includes(interest);
                              return (
                                <button
                                  key={interest}
                                  type="button"
                                  onClick={() => toggleInterest(interest)}
                                  className={`relative text-xs font-bold pl-6 pr-3 py-1.5 rounded-full border transition flex items-center gap-1 ${
                                    isSelected
                                      ? 'bg-neuRed text-white border-neuRed'
                                      : 'bg-white text-gray-600 border-gray-300 hover:border-neuRed hover:text-neuRed'
                                  }`}
                                >
                                  <CheckIcon
                                    className={`h-3 w-3 absolute left-2 top-1/2 -translate-y-1/2 ${
                                      isSelected ? 'opacity-100' : 'opacity-0'
                                    }`}
                                  />
                                  {interest}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-500 mt-2">Search or pick by category; select all that apply.</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={handleSave}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-neuRed text-base font-medium text-white hover:bg-red-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
