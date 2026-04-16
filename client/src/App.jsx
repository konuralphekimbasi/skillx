import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ title: '', description: '', category: 'General' });

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/posts');
      setPosts(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Fetch error:", err);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/posts', formData);
      setFormData({ title: '', description: '', category: 'General' }); // Formu sıfırla
      fetchPosts(); // Listeyi güncelle
    } catch (err) {
      alert("Error adding post!");
    }
  };
const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this skill?")) {
      try {
        await axios.delete(`http://localhost:5000/api/posts/${id}`);
        fetchPosts(); // Listeyi güncelle
      } catch (err) {
        alert("Error deleting post!");
      }
    }
  };
  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-12 border-b pb-6">
          <h1 className="text-5xl font-black text-gray-900 tracking-tighter">
            SkillX <span className="text-blue-600">Feed</span>
          </h1>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider">Backend Connected</span>
          </div>
        </header>

        {/* ADD POST FORM */}
        <section className="mb-12 bg-white p-8 shadow-lg rounded-3xl border border-gray-100">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Share a New Skill</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input 
              type="text" 
              placeholder="Title" 
              className="w-full p-4 bg-gray-50 rounded-xl border focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              required
            />
            <textarea 
              placeholder="Description" 
              className="w-full p-4 bg-gray-50 rounded-xl border focus:ring-2 focus:ring-blue-500 outline-none h-32"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              required
            ></textarea>
            <div className="flex gap-4">
              <select 
                className="p-4 bg-gray-50 rounded-xl border outline-none"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              >
                <option value="Software">Software</option>
                <option value="Design">Design</option>
                <option value="Music">Music</option>
                <option value="General">General</option>
              </select>
              <button type="submit" className="flex-1 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition">
                Post to Feed
              </button>
            </div>
          </form>
        </section>

        {/* POSTS LIST */}
        {loading ? (
          <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>
        ) : (
          <div className="grid gap-8">
            {posts.length > 0 ? (
              posts.map((post) => (
                <article key={post._id} className="bg-white p-8 shadow-md rounded-3xl border border-gray-100">
                  <div className="flex justify-between mb-4">
                    <h2 className="text-2xl font-bold text-gray-800">{post.title}</h2>
                    <button 
                      onClick={() => handleDelete(post._id)}
                      className="ml-2 px-3 py-1 bg-red-100 text-red-600 rounded-lg text-sm font-bold hover:bg-red-200 transition"
                    >
                      Delete
                    </button>
                    <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-lg text-sm font-bold">{post.category}</span>
                  </div>
                  <p className="text-gray-600 mb-6">{post.description}</p>
                  <div className="text-sm text-gray-400 border-t pt-4">By: <span className="text-gray-700">{post.author || 'Anonymous'}</span></div>
                </article>
              ))
            ) : (
              <p className="text-center text-gray-500">No posts yet. Be the first to share!</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;