import { useNavigate } from "react-router-dom";
import { BlogEditor } from "./Blogs";

export default function AddBlog() {
  const navigate = useNavigate();
  return <BlogEditor onDone={() => navigate("/admin/blogs")} />;
}
