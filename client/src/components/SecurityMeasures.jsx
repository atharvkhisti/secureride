import { Shield, Lock, Activity, Server, Key, EyeOff, UserCheck, Zap, FileWarning, Layers } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const SecurityMeasures = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="bg-zinc-900 border-zinc-700 text-green-400 hover:bg-zinc-800 hover:text-green-300 shadow-[0_0_10px_rgba(34,197,94,0.2)]">
          <Shield className="w-4 h-4 mr-2" />
          Security Architecture
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[640px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl gap-2">
            <Shield className="text-green-500 w-6 h-6" /> 
            Defense-in-Depth Architecture
          </DialogTitle>
          <DialogDescription>
            SecureRide implements a 10-layer security architecture aligned with STRIDE threat modeling.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-3 mt-4">
          {/* Layer 1 — Clerk Authentication */}
          <div className="flex gap-4 items-start p-3 border rounded-lg bg-zinc-50">
            <UserCheck className="w-6 h-6 text-violet-600 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold flex items-center gap-2">Authentication <Badge className="text-[10px] bg-violet-100 text-violet-700">Clerk SSO</Badge></h4>
              <p className="text-sm text-muted-foreground">Authentication is fully delegated to Clerk. Passwords are never stored in our database. Clerk handles MFA, session management, and issues cryptographically signed JWTs verified on every API request via <code className="text-xs bg-zinc-200 px-1 rounded">clerkMiddleware()</code>.</p>
            </div>
          </div>

          {/* Layer 2 — RBAC */}
          <div className="flex gap-4 items-start p-3 border rounded-lg bg-zinc-50">
            <Key className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold flex items-center gap-2">Role-Based Access Control <Badge className="text-[10px] bg-blue-100 text-blue-700">RBAC Middleware</Badge></h4>
              <p className="text-sm text-muted-foreground">Strict RBAC enforcement on both frontend (ProtectedRoute) and backend (rbac middleware). Riders cannot invoke Driver API endpoints and vice versa, preventing Elevation of Privilege attacks.</p>
            </div>
          </div>

          {/* Layer 3 — Network Security */}
          <div className="flex gap-4 items-start p-3 border rounded-lg bg-zinc-50">
            <Server className="w-6 h-6 text-zinc-700 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold flex items-center gap-2">Network Security <Badge className="text-[10px] bg-zinc-200 text-zinc-700">Helmet & CORS</Badge></h4>
              <p className="text-sm text-muted-foreground">Helmet enforces CSP, HSTS, X-Frame-Options, and X-Content-Type-Options headers. CORS is locked to the frontend origin with credentials-only access, preventing cross-site request forgery and clickjacking.</p>
            </div>
          </div>

          {/* Layer 4 — IDOR Prevention */}
          <div className="flex gap-4 items-start p-3 border rounded-lg bg-zinc-50">
            <EyeOff className="w-6 h-6 text-indigo-600 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold flex items-center gap-2">IDOR Prevention <Badge className="text-[10px] bg-indigo-100 text-indigo-700">Ownership Middleware</Badge></h4>
              <p className="text-sm text-muted-foreground">Ride IDs use cryptographically random UUIDs instead of sequential ObjectIDs. Backend ownership middleware verifies <code className="text-xs bg-zinc-200 px-1 rounded">riderId/driverId === req.user._id</code> on every resource access, blocking Insecure Direct Object Reference attacks.</p>
            </div>
          </div>

          {/* Layer 5 — Rate Limiting */}
          <div className="flex gap-4 items-start p-3 border rounded-lg bg-zinc-50">
            <Zap className="w-6 h-6 text-amber-600 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold flex items-center gap-2">Rate Limiting <Badge className="text-[10px] bg-amber-100 text-amber-700">express-rate-limit</Badge></h4>
              <p className="text-sm text-muted-foreground">Global API rate limiting caps requests per IP per window. A stricter auth-specific limiter (5 req/15min) prevents brute-force and credential-stuffing attacks against authentication endpoints.</p>
            </div>
          </div>

          {/* Layer 6 — Input Sanitization */}
          <div className="flex gap-4 items-start p-3 border rounded-lg bg-zinc-50">
            <Lock className="w-6 h-6 text-red-600 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold flex items-center gap-2">Input Sanitization <Badge className="text-[10px] bg-red-100 text-red-700">XSS & NoSQL Injection</Badge></h4>
              <p className="text-sm text-muted-foreground">All request bodies, query params, and URL params are processed through <code className="text-xs bg-zinc-200 px-1 rounded">sanitize-html</code> (zero-tag policy) and <code className="text-xs bg-zinc-200 px-1 rounded">express-mongo-sanitize</code> to strip HTML tags and MongoDB query operators (<code className="text-xs bg-zinc-200 px-1 rounded">$gt</code>, <code className="text-xs bg-zinc-200 px-1 rounded">$ne</code>).</p>
            </div>
          </div>

          {/* Layer 7 — HPP */}
          <div className="flex gap-4 items-start p-3 border rounded-lg bg-zinc-50">
            <FileWarning className="w-6 h-6 text-orange-600 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold flex items-center gap-2">Parameter Pollution <Badge className="text-[10px] bg-orange-100 text-orange-700">HPP</Badge></h4>
              <p className="text-sm text-muted-foreground">The <code className="text-xs bg-zinc-200 px-1 rounded">hpp</code> middleware prevents HTTP Parameter Pollution attacks where duplicate query parameters could bypass validation or cause unexpected behavior.</p>
            </div>
          </div>

          {/* Layer 8 — Body Size Limit */}
          <div className="flex gap-4 items-start p-3 border rounded-lg bg-zinc-50">
            <Layers className="w-6 h-6 text-teal-600 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold flex items-center gap-2">DoS Prevention <Badge className="text-[10px] bg-teal-100 text-teal-700">10KB Body Limit</Badge></h4>
              <p className="text-sm text-muted-foreground">Request body parsing is capped at 10KB via <code className="text-xs bg-zinc-200 px-1 rounded">express.json(&#123; limit: '10kb' &#125;)</code>. Oversized payloads are rejected before they reach application logic, mitigating Denial of Service via payload flooding.</p>
            </div>
          </div>

          {/* Layer 9 — Audit Logging */}
          <div className="flex gap-4 items-start p-3 border rounded-lg bg-zinc-50">
            <Activity className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold flex items-center gap-2">Audit Logging <Badge className="text-[10px] bg-green-100 text-green-700">Immutable Trace</Badge></h4>
              <p className="text-sm text-muted-foreground">Every state-changing API call and all failed authorizations are permanently recorded to an append-only MongoDB AuditLog collection with user ID, IP, user-agent, and severity for forensic incident response.</p>
            </div>
          </div>

          {/* Layer 10 — Global Error Handler */}
          <div className="flex gap-4 items-start p-3 border rounded-lg bg-zinc-50">
            <Shield className="w-6 h-6 text-pink-600 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold flex items-center gap-2">Error Handling <Badge className="text-[10px] bg-pink-100 text-pink-700">Information Disclosure</Badge></h4>
              <p className="text-sm text-muted-foreground">A global error handler catches all unhandled exceptions. In production, internal error details and stack traces are suppressed to prevent Information Disclosure, returning only generic error messages to the client.</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
