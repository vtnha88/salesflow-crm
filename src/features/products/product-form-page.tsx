import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { RecordNotFound } from "@/shared/components/crm/record-helpers";
import { useRecord } from "@/shared/hooks/use-data";
import { productService } from '@/shared/services';
import { ProductForm } from "./product-form";

export function ProductCreatePage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="Create product" description="Add an item to your catalog." breadcrumbs={[{ label: "Products", href: "/products" }, { label: "Create" }]} />
      <Card className="p-5 sm:p-8">
        <ProductForm
          submitLabel="Create product"
          onSubmit={async (v) => {
            const p = await productService.create({ ...v, unitsSold: 0, revenue: 0, hue: Math.floor(Math.random() * 360) });
            toast.success("Product created");
            navigate(`/products/${p.id}`);
          }}
        />
      </Card>
    </>
  );
}

export function ProductEditPage() {
  const { id } = useParams();
  const product = useRecord("products", id);
  const navigate = useNavigate();
  if (!product) return <RecordNotFound entity="Product" backHref="/products" />;
  return (
    <>
      <PageHeader title={`Edit ${product.name}`} breadcrumbs={[{ label: "Products", href: "/products" }, { label: product.name, href: `/products/${product.id}` }, { label: "Edit" }]} />
      <Card className="p-5 sm:p-8">
        <ProductForm
          initial={product}
          submitLabel="Save changes"
          onSubmit={async (v) => {
            await productService.update(product.id, v);
            toast.success("Product updated");
            navigate(`/products/${product.id}`);
          }}
        />
      </Card>
    </>
  );
}
