# RakshaQ — Unified Emergency Intelligence & Response Platform

**One platform. Every emergency. Smarter response.**

*This project was built in 2 Hours for an AI-assisted intra-collegiate hackathon event.*

RakshaQ is a multi-hazard emergency reporting and response coordination platform designed to connect citizens, emergency responders, and command-centre operators through a unified digital system.

From reporting an emergency to managing incidents, monitoring local risks, coordinating resources, and making decisions during critical situations, RakshaQ aims to make emergency response more organized, accessible, and informed.

---

## Overview

During disasters and other emergencies, information is often fragmented. Citizens may struggle to report incidents, responders may lack a unified view of ongoing situations, and command-centre operators must make difficult decisions with limited resources.

RakshaQ addresses these challenges through three connected interfaces:

1. **Citizen Platform** — Allows citizens to report emergencies, submit SOS alerts, and access risk and safety information.
2. **Responder Dashboard** — Helps responders review incidents, manage priorities, track operational activity, and coordinate resources.
3. **S.H.I.E.L.D. Emergency Command Centre** — Provides a centralized operational view of threat levels, critical incidents, resource availability, and shortages.

<img width="2880" height="1564" alt="image" src="https://github.com/user-attachments/assets/28e6628e-79ec-475b-87df-75f6049d4789" />

## Key Features

### 1. Citizen Emergency Platform

- Report multiple types of emergencies, not just floods.
- Submit incident descriptions and location information.
- Submit SOS alerts for urgent situations.
- Access emergency-related information through a citizen-friendly interface.
- View local risk information and safety recommendations.
- Access shelter and evacuation-related information.
- Multilingual interface support.

### 2. Local Risk Outlook & Cascading Hazard Intelligence

RakshaQ includes a risk-awareness module designed to help citizens understand potential environmental hazards.

- Weather information using the Open-Meteo API.
- Rainfall outlook and local risk indicators.
- Identification of possible cascading hazards.
- Example: Heavy rainfall → Waterlogging → Road disruption.
- Risk information presented with source and limitation context.

**Important:** The current risk engine uses weather information and predefined susceptibility rules. It is a prototype for risk awareness, not a validated disaster-prediction system. It does not provide guaranteed predictions or exact disaster arrival times.

### 3. Responder Dashboard


<img width="2872" height="1508" alt="image" src="https://github.com/user-attachments/assets/6c197ea5-c683-4f93-a0b3-4d2f3b2b1950" />


A centralized interface for managing incoming emergency reports.

- View submitted incidents.
- Review incident details.
- Update incident priorities and statuses.
- Monitor incident activity.
- View available and deployed resources.
- Coordinate resource allocation.
- Identify incidents requiring additional assistance.

### 4. S.H.I.E.L.D. Emergency Command Centre

<img width="2838" height="1524" alt="image" src="https://github.com/user-attachments/assets/6c1d6c7e-7c92-4ac5-9062-525ed08bd3b1" />

**Strategic Hazard Intelligence, Emergency Logistics & Deployment**

S.H.I.E.L.D. is RakshaQ's command-centre interface, designed to demonstrate operational decision-making during high-pressure emergency situations.

Its capabilities include:

- Global threat-level indicator: Normal, Elevated, or Critical.
- Active critical incident monitoring.
- Available and deployed resource tracking.
- Resource shortage warnings.
- Priority-based operational awareness.
- Interactive resource reallocation between incidents.

#### Dynamic Threat Assessment

The prototype calculates its threat level using predefined conditions based on active incidents, incident priorities, resource availability, and shortages.

The threat level updates when relevant operational data changes.

These are demonstration rules, not official government disaster classifications.

#### Resource Reallocation

One of S.H.I.E.L.D.'s key demonstrations is resource reallocation.

For example:

1. A medium-priority incident has an assigned rescue resource.
2. A new critical incident emerges.
3. The operator identifies the resource that can be reassigned.
4. The resource is transferred from the medium-priority incident to the critical incident.
5. The critical incident receives the resource.
6. The original incident displays a shortage warning if it no longer has sufficient assigned resources.

The allocation logic checks assignment ownership, incident priorities, incident statuses, and resource compatibility to prevent invalid or duplicate assignments within the application state.

---

## System Architecture

RakshaQ follows a modular frontend architecture with a cloud-backed incident data layer.

```text
                    RAKSHAQ PLATFORM
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
     CITIZEN UI       RESPONDER UI      S.H.I.E.L.D.
          |                |                |
          |                |                |
          +----------------+----------------+
                           |
                           v
                  APPLICATION STATE
                     (Zustand)
                           |
              +------------+------------+
              |                         |
              v                         v
        SUPABASE BACKEND           LOCAL LOGIC
              |                         |
       +------+-------+          +------+-------+
       |              |          |              |
       v              v          v              v
    Database       Realtime   Threat Rules   Resource
    Incidents      Updates    Risk Engine    Allocation
       |
       v
  Incident Synchronization

       External Data:
       Open-Meteo API
```

**Architecture note:** Incident records are persisted through Supabase and synchronized through Realtime. Resource inventory and allocation state in the current prototype are maintained locally using Zustand. A shared, transaction-safe resource-management backend is a potential future improvement.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend application |
| TypeScript | Type safety |
| Vite | Development and build tooling |
| Tailwind CSS | Styling and responsive UI |
| Zustand | Application state management |
| Supabase | Backend, database and incident synchronization |
| Open-Meteo API | Weather information |
| Lucide React | Interface icons |

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS recommended)
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/AayushBannapure/Webverse-2026.git
```

### 2. Navigate to the project directory

```bash
cd Webverse-2026
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

```env
VITE_DEMO_MODE=false

VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Replace the placeholders with your Supabase project details.

**Security:** Never commit your `.env` file, Supabase secret key, or service-role key to GitHub. Only use the publishable/anon key in the frontend.

### 5. Configure Supabase

- Create a Supabase project.
- Execute the project's database schema SQL in the Supabase SQL Editor.
- Configure the required authentication and responder profile records.
- Enable Realtime for the incident table if it is not already enabled.
- Verify the database access policies before deploying.

### 6. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

### 7. Build for production

```bash
npm run build
```

The production build is generated in the `dist/` directory.

---

## Project Structure

A simplified overview of the application:

```text
src/
├── components/
│   ├── citizen/
│   ├── responder/
│   └── shared/
│
├── pages/
│   ├── citizen/
│   └── responder/
│
├── engines/
│   └── predictionEngine.ts
│
├── store/
│   └── useMonsoonStore.ts
│
└── ...

public/
supabase_schema.sql
index.html
package.json
vite.config.ts
```

*Note: This is a simplified structure. Refer to the repository for the complete directory layout.*

---

## Demonstration Scenarios

RakshaQ is designed to demonstrate how different parts of an emergency-response workflow connect.

| Scenario | Demonstration |
|---|---|
| Citizen incident reporting | Submit an emergency report and view it in the responder interface. |
| SOS submission | Submit an urgent SOS and verify that it reaches the responder dashboard. |
| Incident synchronization | Verify incident persistence and updates across separate sessions. |
| Cascading hazard awareness | Demonstrate how rainfall may contribute to waterlogging and road disruption. |
| Incident prioritization | Update incident priority and status from the responder dashboard. |
| Resource shortage | Show an incident requiring resources that are not currently available. |
| Critical incident escalation | Introduce a critical incident and observe the command-centre threat level. |
| Resource reallocation | Transfer a resource from a lower-priority incident to a critical incident. |
| Shortage consequences | Observe the shortage warning on the incident from which the resource was transferred. |

---

## Current Limitations

RakshaQ is a hackathon prototype. The following limitations are important:

- Resource inventory and allocation are currently maintained in local application state, rather than a shared, transaction-safe fleet database.
- The risk outlook is based on weather data and predefined rules, not a validated machine-learning disaster forecasting model.
- Resource recommendations are simulated and do not represent verified live dispatch decisions.
- The prototype does not provide guaranteed road-based evacuation ETAs.
- There is no direct integration with India's emergency response number 112.
- The application does not independently dispatch real emergency personnel.
- Threat levels are based on predefined demonstration rules, not official emergency classifications.

**For real emergencies in India, contact 112. RakshaQ is intended as a complementary coordination and information platform, not a replacement for official emergency services.**

---

## Future Scope

Potential areas of further development include:

- Shared, backend-managed resource inventory and assignment transactions.
- Integration with verified government and emergency-management data sources.
- More advanced multi-hazard prediction models.
- Geographic information systems and live mapping.
- Road-network-based evacuation routing.
- Improved GPS-based incident reporting.
- Secure role-based access control and audit trails.
- Scalable deployment for multiple cities and emergency-response organizations.

---

## Why RakshaQ?

Emergency response is not just about receiving an alert. It is about understanding the situation, prioritizing incidents, coordinating limited resources, and making informed decisions.

RakshaQ brings these workflows together in one platform.

**From the first citizen report to the command-centre decision — RakshaQ aims to connect the emergency-response chain.**

---

## Built For

**Webverse Hackathon — 2026**

A collaborative project focused on emergency reporting, incident management, disaster intelligence, and resource coordination.

---

*RakshaQ — One platform. Every emergency. Smarter response.*
