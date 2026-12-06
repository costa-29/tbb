"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type PricingModelOption = "DAILY" | "CONTRACT" | "BOTH";

export default function ProfileForm({ user, isBuilder }: { user: any, isBuilder: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [pricingModel, setPricingModel] = useState<PricingModelOption>(
    (user.builderProfile?.pricingModel as PricingModelOption) || "DAILY"
  );

  const showsDaily = pricingModel === "DAILY" || pricingModel === "BOTH";
  const showsContract = pricingModel === "CONTRACT" || pricingModel === "BOTH";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const res = await fetch("/api/update-profile", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setMessage("Profile updated successfully!");
        router.refresh();
      } else {
        setMessage("Failed to update profile.");
      }
    } catch (error) {
      setMessage("An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card shadow-sm border-0">
      <div className="card-body p-4">
        <h4 className="fw-bold mb-4">Manage Your Profile</h4>
        
        {message && <div className={`alert ${message.includes("success") ? "alert-success" : "alert-danger"}`}>{message}</div>}

        <form onSubmit={handleSubmit}>
          {isBuilder ? (
            /* ================= BUILDER FIELDS ================= */
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-bold small">Full Name</label>
                <input type="text" name="fullName" className="form-control bg-light" defaultValue={user.fullName} required />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold small">Email Address</label>
                <input type="email" name="email" className="form-control bg-light" defaultValue={user.email} disabled />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold small">Phone Number</label>
                <input type="tel" name="phone" className="form-control bg-light" defaultValue={user.phone || ""} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold small">Location</label>
                <input type="text" name="serviceAreas" className="form-control bg-light" defaultValue={user.builderProfile?.serviceAreas?.join(', ') || ""} placeholder="e.g. Kinondoni, Ilala" required />
              </div>
              <div className="col-12">
                <label className="form-label fw-bold small">Upload Profile Photo</label>
                <input type="file" name="profileImage" className="form-control bg-light" accept="image/*" />
              </div>
              <div className="col-12">
                <label className="form-label fw-bold small">Specialty (e.g. Masonry, Plumbing)</label>
                <input type="text" name="specialties" className="form-control bg-light" defaultValue={user.builderProfile?.specialties?.join(', ') || ""} required />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold small">Years of Experience</label>
                <input type="number" name="yearsExperience" className="form-control bg-light" defaultValue={user.builderProfile?.yearsExperience || 0} required />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold small">Pricing Model</label>
                <select
                  name="pricingModel"
                  className="form-select bg-light"
                  value={pricingModel}
                  onChange={(e) => setPricingModel(e.target.value as PricingModelOption)}
                >
                  <option value="DAILY">Daily Rate (Per Day)</option>
                  <option value="CONTRACT">Contract / Quote Based</option>
                  <option value="BOTH">Both (Daily Rate & Contract)</option>
                </select>
              </div>

              {showsDaily && (
                <div className="col-md-6">
                  <label className="form-label fw-bold small">Charge Per Day (TZS)</label>
                  <input
                    type="number"
                    name="dayRate"
                    className="form-control bg-light"
                    defaultValue={user.builderProfile?.dayRate || ""}
                    placeholder="e.g. 35000"
                    required={pricingModel === "DAILY"}
                  />
                </div>
              )}

              {showsContract && (
                <>
                  <div className="col-md-6">
                    <label className="form-label fw-bold small">Minimum Contract Rate (TZS, Optional)</label>
                    <input
                      type="number"
                      name="minContractRate"
                      className="form-control bg-light"
                      defaultValue={user.builderProfile?.minContractRate || ""}
                      placeholder="e.g. 1500000"
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-bold small">Contract & Milestone Terms</label>
                    <textarea
                      name="contractTerms"
                      className="form-control bg-light"
                      rows={2}
                      defaultValue={user.builderProfile?.contractTerms || ""}
                      placeholder="e.g. 40% mobilization deposit, 40% mid-stage, 20% handover"
                    />
                  </div>
                </>
              )}
            </div>
          ) : (
            /* ================= SUPPLIER FIELDS ================= */
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-bold small">Company Name</label>
                <input type="text" name="companyName" className="form-control bg-light" defaultValue={user.supplierProfile?.companyName || user.fullName} required />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold small">Email Address</label>
                <input type="email" name="email" className="form-control bg-light" defaultValue={user.email} disabled />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold small">Phone Number</label>
                <input type="tel" name="phone" className="form-control bg-light" defaultValue={user.phone || ""} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold small">Business Location</label>
                <input type="text" name="businessLocation" className="form-control bg-light" defaultValue={user.supplierProfile?.businessLocation || ""} placeholder="e.g. Kariakoo" required />
              </div>
              <div className="col-12">
                <label className="form-label fw-bold small">Upload Business/Material Image</label>
                <input type="file" name="materialImage" className="form-control bg-light" accept="image/*" />
              </div>
              <div className="col-12">
                <label className="form-label fw-bold small">Delivery Areas (comma separated)</label>
                <input type="text" name="deliveryAreas" className="form-control bg-light" defaultValue={user.supplierProfile?.deliveryAreas?.join(', ') || ""} placeholder="e.g. Dar es Salaam, Pwani" required />
              </div>
              <div className="col-12">
                <label className="form-label fw-bold small">Delivery Policy</label>
                <textarea name="deliveryPolicy" className="form-control bg-light" rows={2} defaultValue={user.supplierProfile?.deliveryPolicy || ""} placeholder="e.g. Free delivery for orders above 5 tons"></textarea>
              </div>
            </div>
          )}

          <button type="submit" className={`btn w-100 mt-4 fw-bold py-2 ${isBuilder ? 'btn-primary' : 'btn-success'}`} disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}