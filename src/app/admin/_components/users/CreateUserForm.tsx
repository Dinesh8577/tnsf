"use client";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Button, Col, Form, Input, Row, Select, Skeleton } from "antd";
import { useRouter } from "next/navigation";
import { api } from "@/app/admin/_lib/apiClient";
import { USER_OPTIONS_KEY, type UserKind, type UserOptions, type UserRow } from "./types";

type Values = {
  firstName: string; lastName: string; email: string; phoneNumber: string; password: string;
  roleId?: string; access: string[]; stateId?: string; districtIds: string[];
};

const LIST_URL = "/admin/website/users/";
const ALL = "ALL";
const VIEW = "view";
const PERMISSION_LABELS: Record<string, string> = { view: "View", create: "Create", edit: "Edit", delete: "Delete", approve: "Approve" };
// Same rule as the server (and the old portal).
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-!@#$%^&*()_+|~=`{}[\]:";'<>?,./]).{6,128}$/;

/** Add New State User / Add New District User: the old portal's form, limited to what the viewer may assign. */
export default function CreateUserForm({ kind }: { kind: UserKind }) {
  const options = useQuery({ queryKey: USER_OPTIONS_KEY, queryFn: ({ signal }) => api<UserOptions>("GET", "/api/users/options", undefined, signal) });
  const router = useRouter();
  const back = <Button icon={<ArrowLeftOutlined />} onClick={() => router.push(LIST_URL)} style={{ marginBottom: 16 }}>Back to users list</Button>;

  if (options.isPending) return <>{back}<Skeleton active paragraph={{ rows: 8 }} /></>;
  if (options.error) return <>{back}<Alert type="error" showIcon message="Could not load the form." description={options.error.message} action={<Button size="small" onClick={() => options.refetch()}>Try again</Button>} /></>;
  if (!options.data.canCreate || options.data.roles[kind].length === 0) {
    return <>{back}<Alert type="info" showIcon message={`You can't add ${kind} users.`} description="Ask an administrator with create access if someone needs to be added." /></>;
  }
  return <>{back}<UserForm kind={kind} options={options.data} /></>;
}

function UserForm({ kind, options }: { kind: UserKind; options: UserOptions }) {
  const [form] = Form.useForm<Values>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const stateId = Form.useWatch("stateId", form);
  const selected = Form.useWatch("districtIds", form) ?? [];

  const districts = kind === "state" ? options.districts.filter((d) => stateId && d.stateId === stateId) : options.districts;
  const districtIds = districts.map((d) => d.id);
  const isAllSelected = districtIds.length > 0 && districtIds.every((id) => selected.includes(id));

  const create = useMutation({
    mutationFn: (v: Values) => api<UserRow>("POST", "/api/users", { ...v, kind, access: v.access.filter((a) => a !== VIEW) }),
    onSuccess: (user) => {
      message.success(`${user.name} was added`);
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      router.push(LIST_URL);
    },
    onError: (e) => { message.error(e.message); },
  });

  // As in the old portal: a state admin gets every permission and district by default; other roles start from view only.
  const onRoleChange = (roleId: string) => {
    const isStateAdmin = options.roles[kind].find((r) => r.id === roleId)?.role === "STATE_ADMIN";
    form.setFieldsValue({ access: isStateAdmin ? [VIEW, ...options.grantable] : [VIEW], districtIds: isStateAdmin ? districtIds : [] });
  };

  return (
    <Form<Values>
      form={form} layout="vertical" requiredMark={false} validateTrigger="onBlur" disabled={create.isPending}
      initialValues={{ access: [VIEW], districtIds: [], stateId: options.lockedStateId ?? undefined }}
      onFinish={(v) => create.mutate(v)} style={{ maxWidth: 900 }}
    >
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Form.Item name="firstName" label="First Name" rules={[{ required: true, whitespace: true, message: "Enter the first name." }, { max: 50, message: "Use at most 50 characters." }]}>
            <Input autoComplete="off" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="lastName" label="Last Name" rules={[{ required: true, whitespace: true, message: "Enter the last name." }, { max: 50, message: "Use at most 50 characters." }]}>
            <Input autoComplete="off" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="email" label="Email Address" rules={[{ required: true, message: "Enter the email address." }, { type: "email", message: "Enter a valid email address, like name@example.com." }]}>
            <Input autoComplete="off" inputMode="email" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="phoneNumber" label="Phone Number" rules={[{ required: true, message: "Enter the phone number." }, { pattern: /^\d{10}$/, message: "Enter a 10-digit phone number." }]}>
            <Input inputMode="numeric" maxLength={10} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="roleId" label="Role" rules={[{ required: true, message: "Choose a role." }]}>
            <Select onChange={onRoleChange} options={options.roles[kind].map((r) => ({ value: r.id, label: r.roleName }))} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="access" label="Permissions" extra="View is always included.">
            <Select
              mode="multiple" maxTagCount="responsive"
              options={[VIEW, ...options.grantable].map((p) => ({ value: p, label: PERMISSION_LABELS[p] ?? p, disabled: p === VIEW }))}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item
            name="password" label="Password"
            rules={[{ required: true, message: "Enter a password." }, { pattern: STRONG_PASSWORD, message: "Use at least 6 characters with an upper-case letter, a lower-case letter, a number and a symbol." }]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
        </Col>
        {kind === "state" && (
          <Col xs={24} md={12}>
            <Form.Item name="stateId" label="Assigned State" rules={[{ required: true, message: "Choose a state." }]}>
              <Select
                disabled={Boolean(options.lockedStateId)} showSearch optionFilterProp="label"
                onChange={() => form.setFieldValue("districtIds", [])}
                options={options.states.map((s) => ({ value: s.id, label: s.name }))}
              />
            </Form.Item>
          </Col>
        )}
        <Col xs={24}>
          <Form.Item
            name="districtIds" label="Assigned Districts"
            rules={[{ required: true, type: "array", min: 1, message: "Choose at least one district." }]}
            extra={kind === "state" && !stateId ? "Choose the state first." : undefined}
            normalize={(value: string[]) => (value.includes(ALL) ? (isAllSelected ? [] : districtIds) : value)}
          >
            <Select
              mode="multiple" maxTagCount="responsive" showSearch optionFilterProp="label" disabled={districts.length === 0}
              options={[
                ...(districts.length > 1 ? [{ value: ALL, label: isAllSelected ? "Deselect All Districts" : "Select All Districts" }] : []),
                ...districts.map((d) => ({ value: d.id, label: d.name })),
              ]}
            />
          </Form.Item>
        </Col>
      </Row>
      <Button type="primary" htmlType="submit" loading={create.isPending}>Create user</Button>
    </Form>
  );
}
