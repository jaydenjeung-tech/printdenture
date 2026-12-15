import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { LAB_SHIP_TO, SHIPPING_LABEL } from "@/lib/shipping";
import { getUPSToken } from "@/lib/ups/token";
import { inboundCaseLabel, isInboundLabelCase, type InboundLabelOrder } from "@/lib/inbound-label";

function upsErrorMessage(raw: string) {
  try {
    const data = JSON.parse(raw) as {
      response?: { errors?: { message?: string }[] };
    };
    const message = data.response?.errors?.[0]?.message;
    if (message) return message;
  } catch {
    // UPS sometimes returns plain text.
  }
  return "UPS could not create the label. Check the pickup address and try again.";
}

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
        },
      }
    );
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();

    // Optional: the case this box is for. Only the case number goes on the label.
    let caseLabel: string | null = null;
    const orderId = String(body?.orderId ?? "").trim();
    if (orderId) {
      const { data: order } = await supabase
        .from("orders")
        .select("id, case_number, product_name, status, order_type")
        .eq("id", orderId)
        .eq("user_id", user.id)
        .maybeSingle<InboundLabelOrder>();
      if (!order || !isInboundLabelCase(order)) {
        return NextResponse.json({ error: "Case not found. Choose one of your open cases." }, { status: 404 });
      }
      caseLabel = inboundCaseLabel(order);
    }
    const contactName = String(body?.contactName ?? "").trim();
    const practiceName = String(body?.practiceName ?? "").trim();
    const phone = String(body?.phone ?? "").replace(/\D/g, "");
    const address = String(body?.address ?? "").trim();
    const city = String(body?.city ?? "").trim();
    const state = String(body?.state ?? "").trim().toUpperCase();
    const zip = String(body?.zip ?? "").trim();

    if (!contactName || phone.length < 10 || !address || !city || state.length !== 2 || !zip) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!process.env.UPS_ACCOUNT_NUMBER?.trim()) {
      return NextResponse.json({ error: "UPS is not configured" }, { status: 503 });
    }

    const shipmentPayload = {
      ShipmentRequest: {
        Request: {
          RequestOption: "nonvalidate",
          TransactionReference: { CustomerContext: `PD-${Date.now()}` },
        },
        Shipment: {
          Description: caseLabel ? `Dental Lab Case ${caseLabel}` : "Dental Lab Case",
          Shipper: {
            Name: practiceName || contactName,
            AttentionName: contactName,
            Phone: { Number: phone },
            ShipperNumber: process.env.UPS_ACCOUNT_NUMBER?.trim(),
            Address: {
              AddressLine: [address],
              City: city,
              StateProvinceCode: state,
              PostalCode: zip,
              CountryCode: "US",
            },
          },
          ShipTo: {
            Name: LAB_SHIP_TO.name,
            AttentionName: caseLabel ? `${LAB_SHIP_TO.attention} ${caseLabel}`.slice(0, 35) : LAB_SHIP_TO.attention,
            Phone: { Number: LAB_SHIP_TO.phone },
            Address: {
              AddressLine: [LAB_SHIP_TO.address],
              City: LAB_SHIP_TO.city,
              StateProvinceCode: LAB_SHIP_TO.state,
              PostalCode: LAB_SHIP_TO.zip,
              CountryCode: "US",
            },
          },
          ShipFrom: {
            Name: practiceName || contactName,
            AttentionName: contactName,
            Phone: { Number: phone },
            Address: {
              AddressLine: [address],
              City: city,
              StateProvinceCode: state,
              PostalCode: zip,
              CountryCode: "US",
            },
          },
          PaymentInformation: {
            ShipmentCharge: {
              Type: "01",
              BillShipper: { AccountNumber: process.env.UPS_ACCOUNT_NUMBER?.trim() },
            },
          },
          Service: { Code: "02", Description: SHIPPING_LABEL },
          Package: {
            Description: "Dental Case",
            Packaging: { Code: "02", Description: "Package" },
            PackageWeight: {
              UnitOfMeasurement: { Code: "LBS", Description: "Pounds" },
              Weight: "1",
            },
          },
        },
        LabelSpecification: {
          LabelImageFormat: { Code: "PDF", Description: "PDF" },
          HTTPUserAgent: "Mozilla/4.5",
        },
      },
    };

    const makeRequest = (accessToken: string) =>
      fetch("https://onlinetools.ups.com/api/shipments/v2409/ship", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
          transId: `PD-${Date.now()}`,
          transactionSrc: "printdenture",
        },
        body: JSON.stringify(shipmentPayload),
      });

    let res = await makeRequest(await getUPSToken());
    if (res.status === 401) {
      res = await makeRequest(await getUPSToken(true));
    }
    const rawText = await res.text();
    if (!res.ok) {
      console.error("UPS shipping failed:", res.status);
      return NextResponse.json({ error: upsErrorMessage(rawText) }, { status: res.status });
    }

    const data = JSON.parse(rawText);
    const packageResults = data?.ShipmentResponse?.ShipmentResults?.PackageResults;
    const labelBase64 = Array.isArray(packageResults)
      ? packageResults[0]?.ShippingLabel?.GraphicImage || null
      : packageResults?.ShippingLabel?.GraphicImage || null;
    const trackingNumber =
      data?.ShipmentResponse?.ShipmentResults?.ShipmentIdentificationNumber || null;

    return NextResponse.json({ success: true, trackingNumber, labelBase64, caseLabel });
  } catch (err: unknown) {
    console.error("UPS label error:", err instanceof Error ? err.message : err);
    const message = err instanceof Error ? err.message : "Unknown error";
    const status = message === "UPS is not configured" ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
