import './App.css'
import React, { useState } from 'react';
import { Plus, X, Download } from 'lucide-react';

export default function ResumeGenerator() {
  const [formData, setFormData] = useState({
    fullName: '',
    address: '',
    phone: '',
    email: '',
    linkedIn: '',
    gitHub: '',
    education: [{ institution: '', certification: '', duration: '', cgpa: '' }],
    skills: [{ category: '', items: '' }],
    projects: [{ name: '', link: '', description: '', technologies: '' }],
    workExperience: [{ company: '', position: '', duration: '', location: '', description: '' }],
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleArrayChange = (index, field, value, section) => {
    const updated = [...formData[section]];
    updated[index][field] = value;
    setFormData(prev => ({ ...prev, [section]: updated }));
  };

  const addField = (section) => {
    if (section === 'education') {
      setFormData(prev => ({
        ...prev,
        education: [...prev.education, { institution: '', certification: '', duration: '', cgpa: '' }]
      }));
    } else if (section === 'skills') {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, { category: '', items: '' }]
      }));
    } else if (section === 'projects') {
      setFormData(prev => ({
        ...prev,
        projects: [...prev.projects, { name: '', link: '', description: '', technologies: '' }]
      }));
    } else if (section === 'workExperience') {
      setFormData(prev => ({
        ...prev,
        workExperience: [...prev.workExperience, { company: '', position: '', duration: '', location: '', description: '' }]
      }));
    }
  };

  const removeField = (index, section) => {
    setFormData(prev => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index)
    }));
  };

  const downloadResume = () => {
    const element = document.getElementById('resume-preview');
    const opt = {
      margin: 8,
      filename: 'resume.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
    };
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    script.onload = () => window.html2pdf().set(opt).from(element).save();
    document.head.appendChild(script);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-3 md:p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-6">
        {/* Form Section */}
        <div className="bg-white rounded-lg shadow-xl p-6 max-h-[90vh] overflow-y-auto">
          <h1 className="text-3xl font-bold text-slate-900 mb-6">Resume Builder</h1>

          {/* Personal Information */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 border-b-2 border-blue-500 pb-2">Personal Information</h2>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={formData.fullName}
              onChange={handleInputChange}
              className="w-full mb-3 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />
            <input
              type="text"
              name="address"
              placeholder="Address"
              value={formData.address}
              onChange={handleInputChange}
              className="w-full mb-3 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleInputChange}
              className="w-full mb-3 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full mb-3 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />
            <input
              type="text"
              name="linkedIn"
              placeholder="LinkedIn URL"
              value={formData.linkedIn}
              onChange={handleInputChange}
              className="w-full mb-3 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />
            <input
              type="text"
              name="gitHub"
              placeholder="GitHub URL"
              value={formData.gitHub}
              onChange={handleInputChange}
              className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />
          </div>

          {/* Education */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-800 border-b-2 border-blue-500 pb-2">Education</h2>
              <button
                onClick={() => addField('education')}
                className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition"
              >
                <Plus size={18} />
              </button>
            </div>
            {formData.education.map((edu, idx) => (
              <div key={idx} className="mb-3 p-3 bg-slate-50 rounded-lg relative">
                {formData.education.length > 1 && (
                  <button
                    onClick={() => removeField(idx, 'education')}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  >
                    <X size={16} />
                  </button>
                )}
                <input
                  type="text"
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => handleArrayChange(idx, 'institution', e.target.value, 'education')}
                  className="w-full mb-2 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
                <input
                  type="text"
                  placeholder="Certification/Degree"
                  value={edu.certification}
                  onChange={(e) => handleArrayChange(idx, 'certification', e.target.value, 'education')}
                  className="w-full mb-2 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
                <input
                  type="text"
                  placeholder="Duration (e.g., Jan 2023 – Ongoing)"
                  value={edu.duration}
                  onChange={(e) => handleArrayChange(idx, 'duration', e.target.value, 'education')}
                  className="w-full mb-2 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
                <input
                  type="text"
                  placeholder="CGPA (Optional)"
                  value={edu.cgpa}
                  onChange={(e) => handleArrayChange(idx, 'cgpa', e.target.value, 'education')}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
              </div>
            ))}
          </div>

          {/* Skills */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-800 border-b-2 border-blue-500 pb-2">Skills</h2>
              <button
                onClick={() => addField('skills')}
                className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition"
              >
                <Plus size={18} />
              </button>
            </div>
            {formData.skills.map((skill, idx) => (
              <div key={idx} className="mb-3 p-3 bg-slate-50 rounded-lg relative">
                {formData.skills.length > 1 && (
                  <button
                    onClick={() => removeField(idx, 'skills')}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  >
                    <X size={16} />
                  </button>
                )}
                <input
                  type="text"
                  placeholder="Category (e.g., Frontend)"
                  value={skill.category}
                  onChange={(e) => handleArrayChange(idx, 'category', e.target.value, 'skills')}
                  className="w-full mb-2 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
                <input
                  type="text"
                  placeholder="Skills (comma-separated)"
                  value={skill.items}
                  onChange={(e) => handleArrayChange(idx, 'items', e.target.value, 'skills')}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
              </div>
            ))}
          </div>

          {/* Projects */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-800 border-b-2 border-blue-500 pb-2">Projects</h2>
              <button
                onClick={() => addField('projects')}
                className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition"
              >
                <Plus size={18} />
              </button>
            </div>
            {formData.projects.map((project, idx) => (
              <div key={idx} className="mb-3 p-3 bg-slate-50 rounded-lg relative">
                {formData.projects.length > 1 && (
                  <button
                    onClick={() => removeField(idx, 'projects')}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  >
                    <X size={16} />
                  </button>
                )}
                <input
                  type="text"
                  placeholder="Project Name"
                  value={project.name}
                  onChange={(e) => handleArrayChange(idx, 'name', e.target.value, 'projects')}
                  className="w-full mb-2 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
                <input
                  type="text"
                  placeholder="Project Link (URL)"
                  value={project.link}
                  onChange={(e) => handleArrayChange(idx, 'link', e.target.value, 'projects')}
                  className="w-full mb-2 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
                <textarea
                  placeholder="Project Description"
                  value={project.description}
                  onChange={(e) => handleArrayChange(idx, 'description', e.target.value, 'projects')}
                  rows="2"
                  className="w-full mb-2 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
                <input
                  type="text"
                  placeholder="Technologies (comma-separated)"
                  value={project.technologies}
                  onChange={(e) => handleArrayChange(idx, 'technologies', e.target.value, 'projects')}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
              </div>
            ))}
          </div>

          {/* Work Experience */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-800 border-b-2 border-blue-500 pb-2">Work Experience</h2>
              <button
                onClick={() => addField('workExperience')}
                className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition"
              >
                <Plus size={18} />
              </button>
            </div>
            {formData.workExperience.map((exp, idx) => (
              <div key={idx} className="mb-3 p-3 bg-slate-50 rounded-lg relative">
                {formData.workExperience.length > 1 && (
                  <button
                    onClick={() => removeField(idx, 'workExperience')}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  >
                    <X size={16} />
                  </button>
                )}
                <input
                  type="text"
                  placeholder="Company Name"
                  value={exp.company}
                  onChange={(e) => handleArrayChange(idx, 'company', e.target.value, 'workExperience')}
                  className="w-full mb-2 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
                <input
                  type="text"
                  placeholder="Position"
                  value={exp.position}
                  onChange={(e) => handleArrayChange(idx, 'position', e.target.value, 'workExperience')}
                  className="w-full mb-2 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
                <input
                  type="text"
                  placeholder="Duration"
                  value={exp.duration}
                  onChange={(e) => handleArrayChange(idx, 'duration', e.target.value, 'workExperience')}
                  className="w-full mb-2 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
                <input
                  type="text"
                  placeholder="Location"
                  value={exp.location}
                  onChange={(e) => handleArrayChange(idx, 'location', e.target.value, 'workExperience')}
                  className="w-full mb-2 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
                <textarea
                  placeholder="Job Description"
                  value={exp.description}
                  onChange={(e) => handleArrayChange(idx, 'description', e.target.value, 'workExperience')}
                  rows="2"
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Resume Preview */}
        <div className="bg-white rounded-lg shadow-xl p-8 max-h-[90vh] overflow-y-auto font-[Georgia]" id="resume-preview">
          {/* Header */}
          <div className="text-center border-b border-slate-800 pb-2 mb-3 mt-0 pt-0">
            <h1 className="text-xl font-bold text-slate-900 tracking-wider mb-1 mt-0">{formData.fullName || 'YOUR NAME'}</h1>
            <div className="text-xs text-slate-700 space-y-0">
              {formData.address && <p className="mb-0">{formData.address}</p>}
              <p className="flex justify-center gap-4 flex-wrap mb-0">
                {formData.phone && <span>{formData.phone}</span>}
                {formData.email && <span>|</span>}
                {formData.email && <span>{formData.email}</span>}
              </p>
              <p className="flex justify-center gap-2 flex-wrap mb-0">
                {formData.linkedIn && <span><a href={formData.linkedIn.startsWith('http') ? formData.linkedIn : 'https://' + formData.linkedIn} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline cursor-pointer hover:text-blue-800">{formData.linkedIn.replace('https://', '').replace('http://', '')}</a></span>}
                {formData.gitHub && formData.linkedIn && <span>|</span>}
                {formData.gitHub && <span><a href={formData.gitHub.startsWith('http') ? formData.gitHub : 'https://' + formData.gitHub} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline cursor-pointer hover:text-blue-800">{formData.gitHub.replace('https://', '').replace('http://', '')}</a></span>}
              </p>
            </div>
          </div>

          {/* Education */}
          {formData.education.some(edu => edu.institution || edu.certification) && (
            <div className="mb-4">
              <h2 className="text-sm font-bold border-b border-slate-800 pb-1 mb-2 uppercase tracking-wide" style={{ color: '#001a4d' }}>Education</h2>
              {formData.education.map((edu, idx) => (
                (edu.institution || edu.certification) && (
                  <div key={idx} className="mb-3 text-xs">
                    <p className="font-semibold text-slate-900 mb-1">{edu.institution || 'Institution'}</p>
                    <p className="text-slate-700">
                      {edu.certification || 'Certification'}
                      {edu.cgpa && <span> ({edu.cgpa})</span>}
                      {edu.duration && <span> | {edu.duration}</span>}
                    </p>
                  </div>
                )
              ))}
            </div>
          )}

          {/* Skills */}
          {formData.skills.some(skill => skill.category || skill.items) && (
            <div className="mb-4">
              <h2 className="text-sm font-bold border-b border-slate-800 pb-1 mb-2 uppercase tracking-wide" style={{ color: '#001a4d' }}>Skills</h2>
              {formData.skills.map((skill, idx) => (
                (skill.category || skill.items) && (
                  <p key={idx} className="text-xs mb-1">
                    <span className="font-semibold">{skill.category}:</span> {skill.items}
                  </p>
                )
              ))}
            </div>
          )}

          {/* Projects */}
          {formData.projects.some(proj => proj.name || proj.description) && (
            <div className="mb-4">
              <h2 className="text-sm font-bold border-b border-slate-800 pb-1 mb-2 uppercase tracking-wide" style={{ color: '#001a4d' }}>Projects</h2>
              {formData.projects.map((project, idx) => (
                (project.name || project.description) && (
                  <div key={idx} className="mb-3 text-xs">
                    <p className="font-semibold text-slate-900 mb-1">
                      {project.name}
                      {project.link && (
                        <a 
                          href={project.link.startsWith('http') ? project.link : 'https://' + project.link}
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 underline cursor-pointer hover:text-blue-800 ml-1"
                        >
                          ({project.link.replace('https://', '').replace('http://', '')})
                        </a>
                      )}
                    </p>
                    {project.description && <p className="mb-1 text-slate-700">{project.description}</p>}
                    {project.technologies && <p className="text-slate-700"><span className="font-semibold">Technologies:</span> {project.technologies}</p>}
                  </div>
                )
              ))}
            </div>
          )}

          {/* Work Experience */}
          {formData.workExperience.some(exp => exp.company || exp.position) && (
            <div>
              <h2 className="text-sm font-bold border-b border-slate-800 pb-1 mb-2 uppercase tracking-wide" style={{ color: '#001a4d' }}>Work Experience</h2>
              {formData.workExperience.map((exp, idx) => (
                (exp.company || exp.position) && (
                  <div key={idx} className="mb-2 text-xs">
                    <div className="flex justify-between">
                      <span className="font-semibold text-slate-900">{exp.company || 'Company'} ({exp.position || 'Position'})</span>
                      <span>{exp.duration}</span>
                    </div>
                    {exp.location && <p className="text-slate-600">{exp.location}</p>}
                    {exp.description && <p className="mt-1">{exp.description}</p>}
                  </div>
                )
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Download Button */}
      <div className="max-w-7xl mx-auto mt-6 flex justify-center">
        <button
          onClick={downloadResume}
          className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg flex items-center gap-2 transition shadow-lg"
        >
          <Download size={20} />
          Download Resume as PDF
        </button>
      </div>
    </div>
  );
}