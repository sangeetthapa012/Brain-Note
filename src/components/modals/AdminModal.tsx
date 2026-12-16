import React, { useCallback, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Crown, Lightbulb, Mail, RefreshCw, ShieldCheck, Star, Tv, UserPlus, X } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { AdminGrantRecord, AppRatingRecord, PurchaseRequestRecord } from '../../types/game';
import {
  adminListAppRatings,
  adminListGrants,
  adminListPurchaseRequests,
  adminReviewPurchaseRequest,
  adminUpsertGrant,
} from '../../utils/cloudSave';
import { soundEngine } from '../../utils/sound';

interface AdminModalProps {
  adminUser: User;
  onGrantsUpdated: () => void;
  onClose: () => void;
}

const BULB_PRESETS = [0, 100, 250, 300, 700, 1000, 1250, 2500];

export const AdminModal: React.FC<AdminModalProps> = ({
  adminUser,
  onGrantsUpdated,
  onClose,
}) => {
  const [tab, setTab] = useState<'grant' | 'requests' | 'ratings' | 'users'>('grant');
  const [targetEmail, setTargetEmail] = useState('');
  const [grantVip, setGrantVip] = useState(true);
  const [grantAdsRemoved, setGrantAdsRemoved] = useState(true);
  const [addBulbs, setAddBulbs] = useState(100);

  const [requests, setRequests] = useState<PurchaseRequestRecord[]>([]);
  const [grants, setGrants] = useState<AdminGrantRecord[]>([]);
  const [ratings, setRatings] = useState<AppRatingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [reqs, grts, rts] = await Promise.all([
        adminListPurchaseRequests(),
        adminListGrants(),
        adminListAppRatings(),
      ]);
      setRequests(reqs);
      setGrants(grts);
      setRatings(rts);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load admin records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleGrantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = targetEmail.trim().toLowerCase();
    if (!cleaned.includes('@') || cleaned.length < 5) {
      setErrorMsg('Please enter a valid Gmail address.');
      return;
    }
    setBusyId('grant_form');
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await adminUpsertGrant(adminUser, cleaned, {
        grantVip,
        grantAdsRemoved,
        addBulbs,
      });
      soundEngine.playCoin();
      setStatusMsg(`Access granted to ${cleaned}!`);
      setTargetEmail('');
      await loadAdminData();
      onGrantsUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save grant.');
    } finally {
      setBusyId(null);
    }
  };

  const handleReviewRequest = async (
    req: PurchaseRequestRecord,
    decision: 'approved' | 'rejected'
  ) => {
    setBusyId(req.id);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await adminReviewPurchaseRequest(adminUser, req, decision);
      soundEngine.playCoin();
      setStatusMsg(
        decision === 'approved'
          ? `Approved ${req.itemTitle} for ${req.requesterEmail}`
          : `Rejected request from ${req.requesterEmail}`
      );
      await loadAdminData();
      onGrantsUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to review request.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleExistingGrant = async (
    grant: AdminGrantRecord,
    field: 'vip' | 'ads'
  ) => {
    setBusyId(grant.id);
    setErrorMsg(null);
    try {
      await adminUpsertGrant(adminUser, grant.targetEmail, {
        setExactVip: field === 'vip' ? !grant.grantVip : grant.grantVip,
        setExactAdsRemoved:
          field === 'ads' ? !grant.grantAdsRemoved : grant.grantAdsRemoved,
        addBulbs: 0,
      });
      soundEngine.playTap();
      await loadAdminData();
      onGrantsUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update access.');
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  return (
    <ModalShell title="ADMIN ACCESS CONTROL" accentColor="#FDE047" onClose={onClose}>
      <div className="flex flex-col gap-3">
        {/* Admin Identity Strip */}
        <div className="px-3 py-2 rounded-xl bg-[#FEF9C3] border-2 border-[#1E1B18] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="font-hand text-xs font-bold truncate">
              Admin: {adminUser.email}
            </span>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadAdminData()}
            className="sketch-btn px-2 py-1 rounded-lg bg-white text-[11px] font-display font-bold flex items-center gap-1 shrink-0"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => setTab('grant')}
            className={`sketch-btn py-2 rounded-xl font-display font-bold text-[11px] ${
              tab === 'grant' ? 'bg-[#A3E635]' : 'bg-white'
            }`}
          >
            Grant
          </button>
          <button
            type="button"
            onClick={() => setTab('requests')}
            className={`sketch-btn py-2 rounded-xl font-display font-bold text-[11px] ${
              tab === 'requests' ? 'bg-[#FDBA74]' : 'bg-white'
            }`}
          >
            Req {pendingCount > 0 ? `(${pendingCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => setTab('ratings')}
            className={`sketch-btn py-2 rounded-xl font-display font-bold text-[11px] ${
              tab === 'ratings' ? 'bg-[#FEF08A]' : 'bg-white'
            }`}
          >
            Ratings ({ratings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`sketch-btn py-2 rounded-xl font-display font-bold text-[11px] ${
              tab === 'users' ? 'bg-[#BAE6FD]' : 'bg-white'
            }`}
          >
            Users ({grants.length})
          </button>
        </div>

        {statusMsg && (
          <div className="px-3 py-2 rounded-xl bg-[#DCFCE7] border-2 border-[#1E1B18] font-hand text-xs font-bold text-emerald-900">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="px-3 py-2 rounded-xl bg-[#FEE2E2] border-2 border-[#DC2626] font-hand text-xs font-bold text-red-900">
            {errorMsg}
          </div>
        )}

        {/* TAB 1: GRANT BY GMAIL */}
        {tab === 'grant' && (
          <form onSubmit={(e) => void handleGrantSubmit(e)} className="flex flex-col gap-3">
            <div>
              <label className="block font-display font-bold text-xs mb-1">
                User&apos;s Gmail Address
              </label>
              <input
                type="email"
                required
                value={targetEmail}
                onChange={(e) => setTargetEmail(e.target.value)}
                placeholder="player@gmail.com"
                className="w-full px-3 py-2 rounded-xl bg-white border-[2.5px] border-[#1E1B18] font-hand text-sm focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGrantVip((v) => !v)}
                className={`sketch-btn py-2 px-2.5 rounded-xl flex items-center justify-center gap-1.5 font-display font-bold text-xs ${
                  grantVip ? 'bg-[#FDE047]' : 'bg-white opacity-70'
                }`}
              >
                <Crown className="w-4 h-4" />
                <span>VIP: {grantVip ? 'YES' : 'NO'}</span>
              </button>

              <button
                type="button"
                onClick={() => setGrantAdsRemoved((v) => !v)}
                className={`sketch-btn py-2 px-2.5 rounded-xl flex items-center justify-center gap-1.5 font-display font-bold text-xs ${
                  grantAdsRemoved ? 'bg-[#FED7AA]' : 'bg-white opacity-70'
                }`}
              >
                <Tv className="w-4 h-4" />
                <span>No Ads: {grantAdsRemoved ? 'YES' : 'NO'}</span>
              </button>
            </div>

            <div>
              <label className="block font-display font-bold text-xs mb-1">
                Add Shop Lightbulbs (+{addBulbs} 💡)
              </label>
              <div className="grid grid-cols-4 gap-1.5 mb-2">
                {BULB_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAddBulbs(amt)}
                    className={`py-1 rounded-lg border-2 border-[#1E1B18] font-display font-bold text-xs ${
                      addBulbs === amt ? 'bg-[#A3E635]' : 'bg-white'
                    }`}
                  >
                    +{amt}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={0}
                max={100000}
                value={addBulbs}
                onChange={(e) => setAddBulbs(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-1.5 rounded-xl bg-white border-2 border-[#1E1B18] font-display font-bold text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={busyId === 'grant_form'}
              className="sketch-btn w-full py-2.5 rounded-2xl bg-[#4ADE80] disabled:opacity-60 font-display font-bold text-sm flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>
                {busyId === 'grant_form' ? 'Saving Grant...' : 'Grant Access to Gmail'}
              </span>
            </button>
          </form>
        )}

        {/* TAB 2: REQUESTS */}
        {tab === 'requests' && (
          <div className="flex flex-col gap-2 max-h-72 overflow-y-auto no-scrollbar">
            {requests.length === 0 ? (
              <p className="font-hand text-sm text-center text-slate-600 py-6">
                No VIP or Shop requests yet.
              </p>
            ) : (
              requests.map((req) => (
                <div
                  key={req.id}
                  className="p-2.5 rounded-2xl bg-white border-2 border-[#1E1B18] flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs truncate">
                        {req.requesterEmail}
                      </div>
                      <div className="font-hand text-xs text-slate-700">
                        {req.itemTitle} ({req.priceLabel})
                        {req.bulbs > 0 ? ` · +${req.bulbs} 💡` : ''}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full border border-[#1E1B18] font-display font-bold text-[10px] uppercase shrink-0 ${
                        req.status === 'approved'
                          ? 'bg-[#86EFAC]'
                          : req.status === 'rejected'
                          ? 'bg-[#FECACA]'
                          : 'bg-[#FEF08A]'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>

                  {req.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyId === req.id}
                        onClick={() => void handleReviewRequest(req, 'approved')}
                        className="sketch-btn flex-1 py-1.5 rounded-xl bg-[#4ADE80] font-display font-bold text-xs flex items-center justify-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === req.id}
                        onClick={() => void handleReviewRequest(req, 'rejected')}
                        className="sketch-btn flex-1 py-1.5 rounded-xl bg-[#FECACA] font-display font-bold text-xs flex items-center justify-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: USER RATINGS */}
        {tab === 'ratings' && (
          <div className="flex flex-col gap-2 max-h-72 overflow-y-auto no-scrollbar">
            {ratings.length === 0 ? (
              <p className="font-hand text-sm text-center text-slate-600 py-6">
                No app ratings submitted yet.
              </p>
            ) : (
              ratings.map((r) => (
                <div
                  key={r.id}
                  className="p-2.5 rounded-2xl bg-white border-2 border-[#1E1B18] flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-xs truncate">
                      {r.raterEmail}
                    </span>
                    <span className="inline-flex items-center gap-0.5 shrink-0">
                      {Array.from({ length: r.stars }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 fill-[#FACC15] text-[#1E1B18]"
                        />
                      ))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-hand text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      <span>To: {r.recipientEmail}</span>
                    </span>
                    <span>{new Date(r.createdAtMs).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: GRANTED USERS */}
        {tab === 'users' && (
          <div className="flex flex-col gap-2 max-h-72 overflow-y-auto no-scrollbar">
            {grants.length === 0 ? (
              <p className="font-hand text-sm text-center text-slate-600 py-6">
                No users granted access yet.
              </p>
            ) : (
              grants.map((g) => (
                <div
                  key={g.id}
                  className="p-2.5 rounded-2xl bg-white border-2 border-[#1E1B18] flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-xs truncate">
                      {g.targetEmail}
                    </span>
                    <span className="inline-flex items-center gap-1 font-display font-bold text-xs shrink-0">
                      <Lightbulb className="w-3.5 h-3.5 fill-[#F59E0B]" />
                      {g.bonusBulbs}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busyId === g.id}
                      onClick={() => void handleToggleExistingGrant(g, 'vip')}
                      className={`px-2 py-0.5 rounded-lg border border-[#1E1B18] font-display font-bold text-[10px] ${
                        g.grantVip ? 'bg-[#FDE047]' : 'bg-slate-100'
                      }`}
                    >
                      VIP: {g.grantVip ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === g.id}
                      onClick={() => void handleToggleExistingGrant(g, 'ads')}
                      className={`px-2 py-0.5 rounded-lg border border-[#1E1B18] font-display font-bold text-[10px] ${
                        g.grantAdsRemoved ? 'bg-[#FED7AA]' : 'bg-slate-100'
                      }`}
                    >
                      No Ads: {g.grantAdsRemoved ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTargetEmail(g.targetEmail);
                        setGrantVip(g.grantVip);
                        setGrantAdsRemoved(g.grantAdsRemoved);
                        setAddBulbs(0);
                        setTab('grant');
                      }}
                      className="ml-auto px-2 py-0.5 rounded-lg border border-[#1E1B18] bg-[#BAE6FD] font-display font-bold text-[10px]"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </ModalShell>
  );
};
