import React, { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { AuthGate, type AuthState } from './components/AuthGate';
import { Home } from './pages/Home';
import { Dashboard } from './pages/Dashboard';
import { MyData } from './pages/MyData';
import { SalesMachine } from './pages/SalesMachine';
import { BrokerSuite } from './pages/BrokerSuite';
import { AdCreator } from './pages/AdCreator';
import { Chat } from './pages/Chat';
import { MarketSpy } from './pages/MarketSpy';
import { Financial } from './pages/Financial';
import { Contracts } from './pages/Contracts';
import { Integrations } from './pages/Integrations';
import { Training } from './pages/Training';
import { News } from './pages/News';
import { TeamManagement } from './pages/TeamManagement';
import { ReferralProgram } from './pages/ReferralProgram';
import { Accelerator } from './pages/Accelerator';
import { PriorityProducts } from './pages/PriorityProducts';
import { SiteGenerator } from './pages/SiteGenerator';
import { Property, Campaign, User, UserRole, AdCreationContext, CompetitorAnalysis } from './types';
import { signOut } from './services/supabase';
import { SaasPlans, Onboarding, AdminMetricsPage, LegalPage, ProofDashboard } from './components/Saas';
import { listProperties, toProperty } from './services/backendData';

function userFromAuth(auth: AuthState): User {
  return {
    id: auth.session.user.id,
    name: auth.profile?.display_name || auth.session.user.email,
    email: auth.session.user.email,
    role: UserRole.BROKER,
    credits: auth.profile?.credits ?? 0,
    avatarUrl: '',
    trustScore: 0,
    trustLevel: 'Bronze',
    referralCode: '',
    performance: { leads: 0, sales: 0, conversionRate: 0, avgCycleDays: 0 },
  };
}

const Workspace: React.FC<{ auth: AuthState }> = ({ auth }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [properties, setProperties] = useState<Property[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [adCreationContext, setAdCreationContext] = useState<AdCreationContext | undefined>(undefined);
  const user = userFromAuth(auth);

  const loadProperties = async () => {
    try {
      const rows = await listProperties();
      setProperties(rows.map(toProperty));
    } catch {
      setProperties([]);
    }
  };

  useEffect(() => { void loadProperties(); }, [auth.session.user.id]);

  const handleCounterCampaign = (analysis: CompetitorAnalysis) => {
    setAdCreationContext({ competitorAnalysis: analysis });
    setActiveTab('superads');
  };
  const handleSelectForAds = (property: Property) => {
    setAdCreationContext({ preSelectedProperty: property });
    setActiveTab('superads');
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onLogout={() => void signOut()}
      user={user}
    >
      {activeTab === 'home' && (
        <Home properties={properties} onBoost={(prop) => handleSelectForAds(prop)} />
      )}
      {activeTab === 'dashboard' && (
        <Dashboard profile={auth.profile} onNavigate={setActiveTab} />
      )}
      {activeTab === 'sales-machine' && <SalesMachine />}
      {activeTab === 'broker-suite' && <BrokerSuite />}
      {activeTab === 'my-data' && (
        <MyData onChanged={() => { void loadProperties(); void auth.refreshProfile(); }} />
      )}
      {activeTab === 'site-generator' && (
        <SiteGenerator properties={properties} user={user} onSelectPropertyForAds={handleSelectForAds} />
      )}
      {activeTab === 'priority-products' && (
        <PriorityProducts
          user={user}
          onSelectPropertyForAds={handleSelectForAds}
          onSelectPropertyForArcads={() => setActiveTab('accelerator')}
          onSelectPropertyForContract={() => setActiveTab('contracts')}
        />
      )}
      {activeTab === 'accelerator' && <Accelerator properties={properties} user={user} />}
      {activeTab === 'financial' && (
        <Financial user={user} onUpdateCredits={() => void auth.refreshProfile()} />
      )}
      {activeTab === 'integrations' && (
        <Integrations onNavigateToPriorityProducts={() => setActiveTab('priority-products')} />
      )}
      {activeTab === 'contracts' && <Contracts properties={properties} user={user} />}
      {activeTab === 'superads' && (
        <AdCreator
          properties={properties}
          user={user}
          creationContext={adCreationContext}
          onCampaignCreated={(c) => {
            setCampaigns([c, ...campaigns]);
            setAdCreationContext(undefined);
            void auth.refreshProfile();
          }}
          onCancel={() => {
            setAdCreationContext(undefined);
            setActiveTab('home');
          }}
        />
      )}
      {activeTab === 'spy' && <MarketSpy onGenerateCounterCampaign={handleCounterCampaign} />}
      {activeTab === 'referral' && <ReferralProgram user={user} properties={properties} />}
      {activeTab === 'team' && <TeamManagement user={user} />}
      {activeTab === 'training' && <Training user={user} />}
      {activeTab === 'news' && <News user={user} />}
      {activeTab === 'chat' && <Chat />}
      {activeTab === 'plans' && <SaasPlans />}
      {activeTab === 'proof' && <ProofDashboard />}
      {activeTab === 'onboarding' && <Onboarding onDone={() => void auth.refreshProfile()} />}
      {activeTab === 'admin-saas' && <AdminMetricsPage />}
      {activeTab === 'legal' && <LegalPage />}
      {activeTab === 'dashboard' && auth.profile && 'onboarding_completed_at' in auth.profile
        && !auth.profile.onboarding_completed_at && (
        <div className="mt-6"><Onboarding onDone={() => void auth.refreshProfile()} /></div>
      )}
    </Layout>
  );
};

export default function App() {
  return (
    <AuthGate appTitle="SuperBroker IA">
      {(auth) => <Workspace auth={auth} />}
    </AuthGate>
  );
}
