import React, { useState } from 'react';

const TASKS = [
  {
    id: 'cleaning',
    name: 'Floor Cleaning',
    icon: '🧹',
    description: 'Autonomous floor scrubbing, vacuuming, and mopping for large commercial spaces.',
    requirements: ['SLAM navigation', 'Obstacle avoidance', 'Docking station', 'Water tank'],
    environments: ['Office', 'Hospital', 'Warehouse', 'Airport'],
  },
  {
    id: 'inventory',
    name: 'Inventory Monitoring',
    icon: '📦',
    description: 'Automated shelf scanning and stock level tracking using vision systems.',
    requirements: ['SLAM navigation', 'Camera array', 'Barcode/RFID reader', 'Cloud sync'],
    environments: ['Warehouse', 'Retail Store', 'Hospital Pharmacy'],
  },
  {
    id: 'delivery',
    name: 'Indoor Delivery',
    icon: '🚚',
    description: 'Point-to-point delivery of packages, meals, or supplies within buildings.',
    requirements: ['SLAM navigation', 'Elevator integration', 'Access control', 'Cargo bay'],
    environments: ['Hospital', 'Hotel', 'Office', 'Campus'],
  },
  {
    id: 'security',
    name: 'Security Patrol',
    icon: '🛡️',
    description: 'Autonomous patrolling with video surveillance, anomaly detection, and alerts.',
    requirements: ['SLAM navigation', '360° camera', 'Night vision', 'Alert system'],
    environments: ['Office', 'Warehouse', 'Campus', 'Parking'],
  },
  {
    id: 'disinfection',
    name: 'UV Disinfection',
    icon: '🔬',
    description: 'Automated UV-C light disinfection for healthcare and public spaces.',
    requirements: ['SLAM navigation', 'UV-C emitter', 'Human detection', 'Safety sensors'],
    environments: ['Hospital', 'Airport', 'Office', 'School'],
  },
  {
    id: 'guide',
    name: 'Visitor Guide',
    icon: '🤖',
    description: 'Interactive wayfinding and information robot for visitors and guests.',
    requirements: ['SLAM navigation', 'Touch display', 'Voice interaction', 'Multi-language'],
    environments: ['Hospital', 'Airport', 'Museum', 'Hotel'],
  },
];

const VENDORS = [
  {
    id: 'v1',
    name: 'CleanBot Pro',
    company: 'AutoScrub Robotics',
    logo: '🤖',
    tasks: ['cleaning', 'disinfection'],
    matchFeatures: {
      cleaning: { score: 95, strengths: ['Industrial-grade scrubbing', 'Self-emptying', '8hr battery'], deployTime: '2-3 days' },
      disinfection: { score: 78, strengths: ['UV-C add-on module', 'Safety compliant'], deployTime: '3-5 days' },
    },
    integrations: ['Elevator API', 'Access Control'],
    priceRange: '$2,500 - $4,000/mo',
    deployedSites: 142,
  },
  {
    id: 'v2',
    name: 'ScanDrone X1',
    company: 'InventoryAI',
    logo: '📡',
    tasks: ['inventory'],
    matchFeatures: {
      inventory: { score: 97, strengths: ['99.8% scan accuracy', 'Real-time dashboard', 'Multi-aisle support'], deployTime: '1-2 days' },
    },
    integrations: ['WMS API', 'SAP Integration', 'Cloud Dashboard'],
    priceRange: '$1,800 - $3,200/mo',
    deployedSites: 89,
  },
  {
    id: 'v3',
    name: 'CarryBot M2',
    company: 'MoveX Robotics',
    logo: '📦',
    tasks: ['delivery', 'guide'],
    matchFeatures: {
      delivery: { score: 92, strengths: ['50kg payload', 'Elevator integration', 'Multi-floor routing'], deployTime: '3-5 days' },
      guide: { score: 74, strengths: ['10" touch display', 'Basic voice interaction'], deployTime: '1-2 days' },
    },
    integrations: ['Elevator API', 'Access Control', 'PMS Integration'],
    priceRange: '$2,000 - $3,500/mo',
    deployedSites: 67,
  },
  {
    id: 'v4',
    name: 'GuardBot S1',
    company: 'SecureRoam',
    logo: '🛡️',
    tasks: ['security'],
    matchFeatures: {
      security: { score: 94, strengths: ['360° 4K camera', 'AI anomaly detection', 'Real-time alerts'], deployTime: '2-4 days' },
    },
    integrations: ['VMS Integration', 'Access Control', 'Alarm Systems'],
    priceRange: '$3,000 - $5,000/mo',
    deployedSites: 53,
  },
  {
    id: 'v5',
    name: 'MediBot H1',
    company: 'HealthFlow Robotics',
    logo: '🏥',
    tasks: ['delivery', 'disinfection', 'guide'],
    matchFeatures: {
      delivery: { score: 88, strengths: ['Sterile cargo bay', 'Hospital-grade navigation', 'Nurse call integration'], deployTime: '5-7 days' },
      disinfection: { score: 93, strengths: ['Hospital-certified UV-C', 'Room mapping', 'Auto scheduling'], deployTime: '3-4 days' },
      guide: { score: 82, strengths: ['Patient-friendly UI', 'Multi-language', 'Accessibility features'], deployTime: '2-3 days' },
    },
    integrations: ['HIS Integration', 'Elevator API', 'Nurse Call System'],
    priceRange: '$3,500 - $6,000/mo',
    deployedSites: 31,
  },
  {
    id: 'v6',
    name: 'NeatFloor R3',
    company: 'CleanTech Solutions',
    logo: '✨',
    tasks: ['cleaning'],
    matchFeatures: {
      cleaning: { score: 88, strengths: ['Quiet operation <55dB', 'Eco-friendly solutions', 'Compact design'], deployTime: '1-2 days' },
    },
    integrations: ['Basic API', 'Cloud Dashboard'],
    priceRange: '$1,200 - $2,200/mo',
    deployedSites: 210,
  },
  {
    id: 'v7',
    name: 'StockEye V2',
    company: 'RetailSense',
    logo: '👁️',
    tasks: ['inventory'],
    matchFeatures: {
      inventory: { score: 85, strengths: ['Retail-optimized', 'Planogram compliance', 'Price tag scanning'], deployTime: '2-3 days' },
    },
    integrations: ['POS Integration', 'Retail Analytics', 'Cloud Dashboard'],
    priceRange: '$1,500 - $2,800/mo',
    deployedSites: 124,
  },
];

function getScoreColor(score) {
  if (score >= 90) return '#22c55e';
  if (score >= 80) return '#eab308';
  if (score >= 70) return '#f97316';
  return '#ef4444';
}

export default function TaskMatcher() {
  const [selectedTask, setSelectedTask] = useState(null);

  const matchedVendors = selectedTask
    ? VENDORS
        .filter((v) => v.tasks.includes(selectedTask.id))
        .map((v) => ({ ...v, match: v.matchFeatures[selectedTask.id] }))
        .sort((a, b) => b.match.score - a.match.score)
    : [];

  return (
    <div className="main-layout">
      {/* Left: Task List */}
      <aside className="sidebar task-sidebar">
        <div className="sidebar-section">
          <h3 className="sidebar-title">DEPLOYMENT TASKS</h3>
          <p className="sidebar-desc">Select a task to find matching robot vendors</p>
        </div>
        <div className="task-list">
          {TASKS.map((task) => (
            <button
              key={task.id}
              className={`task-item ${selectedTask?.id === task.id ? 'active' : ''}`}
              onClick={() => setSelectedTask(task)}
            >
              <span className="task-icon">{task.icon}</span>
              <div className="task-info">
                <span className="task-name">{task.name}</span>
                <span className="task-envs">{task.environments.slice(0, 3).join(', ')}</span>
              </div>
              {selectedTask?.id === task.id && <span className="task-check">✓</span>}
            </button>
          ))}
        </div>
      </aside>

      {/* Right: Vendor Match Results */}
      <div className="match-panel">
        {!selectedTask ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h2>Select a Task</h2>
            <p>Choose a deployment task from the left panel to see matching robot vendors</p>
          </div>
        ) : (
          <>
            {/* Task Detail Header */}
            <div className="task-header">
              <div className="task-header-top">
                <span className="task-header-icon">{selectedTask.icon}</span>
                <div>
                  <h2 className="task-header-name">{selectedTask.name}</h2>
                  <p className="task-header-desc">{selectedTask.description}</p>
                </div>
              </div>
              <div className="task-meta">
                <div className="meta-group">
                  <span className="meta-label">Requirements</span>
                  <div className="tag-list">
                    {selectedTask.requirements.map((r) => (
                      <span key={r} className="tag tag-req">{r}</span>
                    ))}
                  </div>
                </div>
                <div className="meta-group">
                  <span className="meta-label">Environments</span>
                  <div className="tag-list">
                    {selectedTask.environments.map((e) => (
                      <span key={e} className="tag tag-env">{e}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Vendor Cards */}
            <div className="vendor-section">
              <h3 className="vendor-section-title">
                Matched Vendors <span className="vendor-count">{matchedVendors.length} found</span>
              </h3>
              <div className="vendor-grid">
                {matchedVendors.map((vendor, idx) => (
                  <div key={vendor.id} className="vendor-card">
                    <div className="vendor-rank">#{idx + 1}</div>
                    <div className="vendor-card-header">
                      <span className="vendor-logo">{vendor.logo}</span>
                      <div className="vendor-identity">
                        <span className="vendor-name">{vendor.name}</span>
                        <span className="vendor-company">{vendor.company}</span>
                      </div>
                      <div className="vendor-score" style={{ borderColor: getScoreColor(vendor.match.score) }}>
                        <span className="score-value" style={{ color: getScoreColor(vendor.match.score) }}>
                          {vendor.match.score}
                        </span>
                        <span className="score-label">Match</span>
                      </div>
                    </div>

                    <div className="vendor-strengths">
                      <span className="vendor-label">Strengths</span>
                      <ul>
                        {vendor.match.strengths.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="vendor-details">
                      <div className="vendor-detail">
                        <span className="detail-label">Deploy Time</span>
                        <span className="detail-value">{vendor.match.deployTime}</span>
                      </div>
                      <div className="vendor-detail">
                        <span className="detail-label">Price</span>
                        <span className="detail-value">{vendor.priceRange}</span>
                      </div>
                      <div className="vendor-detail">
                        <span className="detail-label">Sites Deployed</span>
                        <span className="detail-value">{vendor.deployedSites}</span>
                      </div>
                    </div>

                    <div className="vendor-integrations">
                      <span className="vendor-label">Integrations</span>
                      <div className="tag-list">
                        {vendor.integrations.map((i) => (
                          <span key={i} className="tag tag-int">{i}</span>
                        ))}
                      </div>
                    </div>

                    <button className="btn btn-contact">Request Quote</button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
