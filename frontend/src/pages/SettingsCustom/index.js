import React, { useState, useEffect } from "react";
import MainContainer from "../../components/MainContainer";
import Title from "../../components/Title";
import Icon from "../../components/Icon";

// Shadcn/UI Components
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";

import SchedulesForm from "../../components/SchedulesForm";
import CompaniesManager from "../../components/CompaniesManager";
import PlansManager from "../../components/PlansManager";
import HelpsManager from "../../components/HelpsManager";
import Options from "../../components/Settings/Options";
import IntegrationSettings from "../../components/IntegrationSettings";

import { i18n } from "../../translate/i18n.js";
import { toast } from "react-toastify";

import useCompanies from "../../hooks/useCompanies";
import useAuth from "../../hooks/useAuth.js";
import useSettings from "../../hooks/useSettings";

import OnlyForSuperUser from "../../components/OnlyForSuperUser";

const SettingsCustom = () => {
  const [tab, setTab] = useState("options");
  const [schedules, setSchedules] = useState([]);
  const [company, setCompany] = useState({});
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState({});
  const [settings, setSettings] = useState({});
  const [schedulesEnabled, setSchedulesEnabled] = useState(false);

  const { getCurrentUserInfo } = useAuth();
  const { find, updateSchedules } = useCompanies();
  const { getAll: getAllSettings } = useSettings();

  useEffect(() => {
    async function findData() {
      setLoading(true);
      try {
        const companyId = localStorage.getItem("companyId");
        const company = await find(companyId);
        const settingList = await getAllSettings();
        setCompany(company);
        setSchedules(company.schedules);
        setSettings(settingList);

        if (Array.isArray(settingList)) {
          const scheduleType = settingList.find(
            (d) => d.key === "scheduleType"
          );
          if (scheduleType) {
            setSchedulesEnabled(scheduleType.value === "company");
          }
        }

        const user = await getCurrentUserInfo();
        setCurrentUser(user);
      } catch (e) {
        toast.error(e);
      }
      setLoading(false);
    }
    findData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabChange = (newValue) => {
    async function findData() {
      setLoading(true);
      try {
        const companyId = localStorage.getItem("companyId");
        const company = await find(companyId);
        const settingList = await getAllSettings();
        setCompany(company);
        setSchedules(company.schedules);
        setSettings(settingList);

        if (Array.isArray(settingList)) {
          const scheduleType = settingList.find(
            (d) => d.key === "scheduleType"
          );
          if (scheduleType) {
            setSchedulesEnabled(scheduleType.value === "company");
          }
        }

        const user = await getCurrentUserInfo();
        setCurrentUser(user);
      } catch (e) {
        toast.error(e);
      }
      setLoading(false);
    }
    findData();

    setTab(newValue);
  };

  const handleSubmitSchedules = async (data) => {
    setLoading(true);
    try {
      setSchedules(data);
      await updateSchedules({ id: company.id, schedules: data });
      toast.success("Horários atualizados com sucesso.");
    } catch (e) {
      toast.error(e);
    }
    setLoading(false);
  };

  const isSuper = () => {
    return currentUser.super;
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F9F9F9' }}>
      <MainContainer>
        
        <div className="w-full px-1 py-2">
          <Card 
            className="bg-white shadow-sm overflow-hidden" 
            style={{ border: '1px solid #DDDDDD', borderRadius: '12px' }}
          >
            <CardHeader 
              className="border-b px-3 py-2" 
              style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}
            >
              <CardTitle 
                className="text-lg font-semibold" 
                style={{ color: '#1E1E1E' }}
              >
                Configurações do Sistema
              </CardTitle>
              <CardDescription 
                className="text-sm mt-1" 
                style={{ color: '#5E5E5E' }}
              >
                Gerencie as configurações e preferências do sistema
              </CardDescription>
            </CardHeader>

            <CardContent className="p-0">
              <Tabs 
                value={tab} 
                onValueChange={handleTabChange}
                className="w-full"
              >
                <div 
                  className="border-b px-3 py-2" 
                  style={{ backgroundColor: '#FFFFFF', borderColor: '#DDDDDD' }}
                >
                  <TabsList 
                    className="inline-flex h-10 items-center justify-start rounded-full p-1 gap-1"
                    style={{ 
                      backgroundColor: '#F9F9F9', 
                      border: '1px solid #DDDDDD'
                    }}
                  >
                    <TabsTrigger 
                      value="options"
                      className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                      style={{
                        color: tab === 'options' ? '#FFFFFF' : '#5E5E5E',
                        backgroundColor: tab === 'options' ? '#00142a' : 'transparent',
                        boxShadow: tab === 'options' ? '0px 1px 2px 0px rgba(16,24,40,0.05)' : 'none'
                      }}
                    >
                      <Icon 
                        name="settings-02" 
                        className="w-4 h-4 mr-2" 
                        style={{ 
                          filter: tab === 'options' 
                            ? 'brightness(0) invert(1)' 
                            : 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)'
                        }} 
                      />
                      Opções
                    </TabsTrigger>
                    
                    <TabsTrigger 
                      value="integrations"
                      className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                      style={{
                        color: tab === 'integrations' ? '#FFFFFF' : '#5E5E5E',
                        backgroundColor: tab === 'integrations' ? '#00142a' : 'transparent',
                        boxShadow: tab === 'integrations' ? '0px 1px 2px 0px rgba(16,24,40,0.05)' : 'none'
                      }}
                    >
                      <Icon 
                        name="link-01" 
                        className="w-4 h-4 mr-2" 
                        style={{ 
                          filter: tab === 'integrations' 
                            ? 'brightness(0) invert(1)' 
                            : 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)'
                        }} 
                      />
                      Integrações
                    </TabsTrigger>
                    
                    {schedulesEnabled && (
                      <TabsTrigger 
                        value="schedules"
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                        style={{
                          color: tab === 'schedules' ? '#FFFFFF' : '#5E5E5E',
                          backgroundColor: tab === 'schedules' ? '#00142a' : 'transparent',
                          boxShadow: tab === 'schedules' ? '0px 1px 2px 0px rgba(16,24,40,0.05)' : 'none'
                        }}
                      >
                        <Icon 
                          name="clock" 
                          className="w-4 h-4 mr-2" 
                          style={{ 
                            filter: tab === 'schedules' 
                              ? 'brightness(0) invert(1)' 
                              : 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)'
                          }} 
                        />
                        Horários
                      </TabsTrigger>
                    )}
                    
                    {isSuper() && (
                      <TabsTrigger 
                        value="companies"
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                        style={{
                          color: tab === 'companies' ? '#FFFFFF' : '#5E5E5E',
                          backgroundColor: tab === 'companies' ? '#00142a' : 'transparent',
                          boxShadow: tab === 'companies' ? '0px 1px 2px 0px rgba(16,24,40,0.05)' : 'none'
                        }}
                      >
                        <Icon 
                          name="building-01" 
                          className="w-4 h-4 mr-2" 
                          style={{ 
                            filter: tab === 'companies' 
                              ? 'brightness(0) invert(1)' 
                              : 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)'
                          }} 
                        />
                        Empresas
                      </TabsTrigger>
                    )}
                    
                    {isSuper() && (
                      <TabsTrigger 
                        value="plans"
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                        style={{
                          color: tab === 'plans' ? '#FFFFFF' : '#5E5E5E',
                          backgroundColor: tab === 'plans' ? '#00142a' : 'transparent',
                          boxShadow: tab === 'plans' ? '0px 1px 2px 0px rgba(16,24,40,0.05)' : 'none'
                        }}
                      >
                        <Icon 
                          name="credit-card-01" 
                          className="w-4 h-4 mr-2" 
                          style={{ 
                            filter: tab === 'plans' 
                              ? 'brightness(0) invert(1)' 
                              : 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)'
                          }} 
                        />
                        Planos
                      </TabsTrigger>
                    )}
                    
                    {isSuper() && (
                      <TabsTrigger 
                        value="helps"
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                        style={{
                          color: tab === 'helps' ? '#FFFFFF' : '#5E5E5E',
                          backgroundColor: tab === 'helps' ? '#00142a' : 'transparent',
                          boxShadow: tab === 'helps' ? '0px 1px 2px 0px rgba(16,24,40,0.05)' : 'none'
                        }}
                      >
                        <Icon 
                          name="help-circle" 
                          className="w-4 h-4 mr-2" 
                          style={{ 
                            filter: tab === 'helps' 
                              ? 'brightness(0) invert(1)' 
                              : 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)'
                          }} 
                        />
                        Ajuda
                      </TabsTrigger>
                    )}
                  </TabsList>
                </div>

                <div className="p-3">
                  <TabsContent value="options" className="mt-0">
                    <div className="w-full">
                      <Options
                        settings={settings}
                        scheduleTypeChanged={(value) =>
                          setSchedulesEnabled(value === "company")
                        }
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="integrations" className="mt-0">
                    <div className="w-full">
                      <IntegrationSettings />
                    </div>
                  </TabsContent>

                  {schedulesEnabled && (
                    <TabsContent value="schedules" className="mt-0">
                      <div className="w-full">
                        <SchedulesForm
                          loading={loading}
                          onSubmit={handleSubmitSchedules}
                          initialValues={schedules}
                        />
                      </div>
                    </TabsContent>
                  )}

                  <OnlyForSuperUser
                    user={currentUser}
                    yes={() => (
                      <TabsContent value="companies" className="mt-0">
                        <div className="w-full">
                          <CompaniesManager />
                        </div>
                      </TabsContent>
                    )}
                  />

                  <OnlyForSuperUser
                    user={currentUser}
                    yes={() => (
                      <TabsContent value="plans" className="mt-0">
                        <div className="w-full">
                          <PlansManager />
                        </div>
                      </TabsContent>
                    )}
                  />

                  <OnlyForSuperUser
                    user={currentUser}
                    yes={() => (
                      <TabsContent value="helps" className="mt-0">
                        <div className="w-full">
                          <HelpsManager />
                        </div>
                      </TabsContent>
                    )}
                  />
                </div>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </MainContainer>
    </div>
  );
};

export default SettingsCustom;
