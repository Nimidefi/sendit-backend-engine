import { RoleGuard } from "@/components/role-guard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminPricingPage() {
  return (
    <RoleGuard allow={["Admin"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Pricing model</h1>
          <p className="mt-1 text-muted-foreground">XGBoost model metadata.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">Dynamic pricing model</CardTitle>
            <CardDescription>
              The live XGBoost model is loaded server-side from <code>app/ml/pricing_model.json</code>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Training script:</span> <code>app/ml/train.py</code>
            </p>
            <p>
              <span className="text-muted-foreground">Predictor:</span> <code>app/ml/predict.py::predict_dynamic_price</code>
            </p>
            <p>
              <span className="text-muted-foreground">Features:</span> weight_kg, distance_km, hour_of_day, is_rush_hour
            </p>
            <p>
              <span className="text-muted-foreground">Baseline formula:</span> 1000 NGN + 150 NGN/kg + 50 NGN/km
            </p>
            <p>
              <span className="text-muted-foreground">Distance source:</span> OSRM (computed in <code>app/services/maps.py</code>)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">Retraining</CardTitle>
            <CardDescription>
              To retrain the model, run <code>python -m app.ml.train</code> from the backend root and
              restart the API. The new model is read at import time, so a reload is required.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </RoleGuard>
  );
}
